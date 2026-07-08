<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class SubscriptionPayment extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->library('Auth_lib');
        $this->load->library('Paymee_lib');
        $this->load->model('Plan_model');
    }

    /**
     * POST /api/subscription-payments/initiate
     * Start a subscription payment (card or bank transfer)
     */
    public function initiate()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();
        $plan_id = (int) ($input['plan_id'] ?? 0);
        $billing_cycle = ($input['billing_cycle'] ?? 'monthly') === 'yearly' ? 'yearly' : 'monthly';
        $method = ($input['payment_method'] ?? 'card') === 'bank_transfer' ? 'bank_transfer' : 'card';

        $plan = $this->Plan_model->get($plan_id);
        if (!$plan) $this->error('Plan introuvable', 404);

        $amount = $billing_cycle === 'yearly' ? $plan->price_yearly : $plan->price_monthly;
        if ($amount <= 0) $this->error('Ce plan est gratuit');

        $reference = 'SUB-' . strtoupper(substr(md5(uniqid()), 0, 10));

        $data = [
            'company_id'     => $this->company_id,
            'plan_id'        => $plan_id,
            'amount'         => $amount,
            'billing_cycle'  => $billing_cycle,
            'payment_method' => $method,
            'status'         => 'pending',
            'reference'      => $reference,
            'created_by'     => $this->user_id,
        ];

        $this->db->insert('subscription_payments', $data);
        $payment_id = $this->db->insert_id();

        if ($method === 'card') {
            $company = $this->db->get_where('companies', ['id' => $this->company_id])->row();
            $user = $this->db->get_where('users', ['id' => $this->user_id])->row();

            $paymee_data = [
                'amount'        => $amount,
                'reference'     => $reference,
                'note'          => 'Paiement abonnement ' . $plan->name . ' (' . $billing_cycle . ')',
                'first_name'    => $user->firstname ?? 'Client',
                'last_name'     => $user->lastname ?? '',
                'email'         => $user->email ?? '',
                'phone'         => $company->phone ?? '',
            ];

            $result = $this->paymee_lib->createPayment($paymee_data);

            if ($result['success']) {
                $this->db->where('id', $payment_id)->update('subscription_payments', [
                    'paymee_token'        => $result['token'],
                    'paymee_transaction_id' => $result['transaction_id'],
                    'status'              => 'processing',
                ]);

                $this->success([
                    'payment_id'    => $payment_id,
                    'reference'     => $reference,
                    'amount'        => $amount,
                    'payment_url'   => $result['payment_url'],
                    'paymee_token'  => $result['token'],
                ]);
            } else {
                $this->db->where('id', $payment_id)->update('subscription_payments', [
                    'status' => 'failed',
                    'notes'  => $result['message'] ?? 'Erreur Paymee',
                ]);
                $this->error($result['message'] ?? 'Erreur de paiement', 400);
            }
        } else {
            // Bank transfer: return bank details
            $bank_info = $this->db->select('bank_name, bank_iban, bank_bic, bank_holder')
                ->where('id', 1)->get('companies')->row();

            $this->success([
                'payment_id'    => $payment_id,
                'reference'     => $reference,
                'amount'        => $amount,
                'bank_info'     => $bank_info,
                'instructions'  => 'Veuillez effectuer un virement du montant de ' . number_format($amount, 2, ',', ' ') . ' TND sur le compte ci-dessus. Utilisez la reference "' . $reference . '" comme motif du virement.',
            ]);
        }
    }

    /**
     * POST /api/subscription-payments/callback
     * Paymee webhook callback
     */
    public function callback()
    {
        $input = $this->get_input();
        $token = $input['token'] ?? $this->input->post('token');

        if (!$token) {
            $this->error('Token manquant', 400);
        }

        $payment = $this->db->where('paymee_token', $token)->get('subscription_payments')->row();
        if (!$payment) {
            $this->error('Paiement introuvable', 404);
        }

        // Verify with Paymee
        $verification = $this->paymee_lib->verifyPayment($token);

        if ($verification['success'] && $verification['status'] === 'confirmed') {
            $this->db->where('id', $payment->id)->update('subscription_payments', [
                'status'  => 'completed',
                'paid_at' => date('Y-m-d H:i:s'),
            ]);
            $this->activatePlanForCompany($payment->company_id, $payment->plan_id, $payment->billing_cycle);
            $this->success(null, 'Paiement confirme');
        } else {
            $this->db->where('id', $payment->id)->update('subscription_payments', [
                'status' => 'failed',
                'notes'  => $verification['message'] ?? 'Paiement non confirme',
            ]);
            $this->error('Paiement non confirme', 400);
        }
    }

    /**
     * GET /api/subscription-payments/return
     * Return URL after Paymee payment (frontend redirect)
     */
    public function return()
    {
        $token = $this->input->get('token');
        $status = $this->input->get('status');

        // Update payment status
        if ($token) {
            $payment = $this->db->where('paymee_token', $token)->get('subscription_payments')->row();
            if ($payment && $payment->status === 'processing') {
                $new_status = ($status === 'success') ? 'completed' : 'failed';
                $this->db->where('id', $payment->id)->update('subscription_payments', [
                    'status'  => $new_status,
                    'paid_at' => $new_status === 'completed' ? date('Y-m-d H:i:s') : null,
                ]);

                if ($new_status === 'completed') {
                    $this->activatePlanForCompany($payment->company_id, $payment->plan_id, $payment->billing_cycle);
                }
            }
        }

        // Redirect to frontend
        $frontend_url = $status === 'success'
            ? '/plans?payment=success'
            : '/plans?payment=failed';
        redirect($frontend_url);
    }

    /**
     * GET /api/subscription-payments/history
     * Get payment history for current company
     */
    public function history()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $payments = $this->db
            ->select('sp.*, p.name as plan_name, p.code as plan_code')
            ->from('subscription_payments sp')
            ->join('plans p', 'p.id = sp.plan_id')
            ->where('sp.company_id', $this->company_id)
            ->order_by('sp.created_at', 'DESC')
            ->limit(50)
            ->get()
            ->result();

        $this->success($payments);
    }

    /**
     * POST /api/subscription-payments/{id}/declare-transfer
     * Client declares they have made the bank transfer
     */
    public function declare_transfer($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $payment = $this->db->where('id', $id)->where('company_id', $this->company_id)->get('subscription_payments')->row();
        if (!$payment) $this->error('Paiement introuvable', 404);
        if ($payment->status !== 'pending') $this->error('Deja traite', 400);

        $input = $this->get_input();
        $bank_name = trim($input['bank_name'] ?? '');
        $transfer_date = $input['transfer_date'] ?? date('Y-m-d');
        $notes = trim($input['notes'] ?? '');

        if (!$bank_name) $this->error('Nom de banque requis');

        $this->db->where('id', $id)->update('subscription_payments', [
            'status'              => 'pending_verification',
            'bank_name'           => $bank_name,
            'bank_transfer_date'  => $transfer_date,
            'transfer_declared_at' => date('Y-m-d H:i:s'),
            'notes'               => $notes,
        ]);

        $this->success(null, 'Virement declare. En attente de verification par l\'administrateur.');
    }

    /**
     * POST /api/subscription-payments/{id}/confirm
     * Super admin confirms a bank transfer payment
     */
    public function confirm($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);
        if ($this->user_role !== 'super_admin') $this->error('Acces refuse', 403);

        $payment = $this->db->where('id', $id)->get('subscription_payments')->row();
        if (!$payment) $this->error('Paiement introuvable', 404);
        if (!in_array($payment->status, ['pending', 'pending_verification'])) $this->error('Deja traite', 400);

        $this->db->where('id', $id)->update('subscription_payments', [
            'status'        => 'completed',
            'paid_at'       => date('Y-m-d H:i:s'),
            'confirmed_by'  => $this->user_id,
            'confirmed_at'  => date('Y-m-d H:i:s'),
        ]);

        $this->activatePlanForCompany($payment->company_id, $payment->plan_id, $payment->billing_cycle);
        $this->success(null, 'Paiement confirme');
    }

    /**
     * POST /api/subscription-payments/{id}/reject
     * Super admin rejects a bank transfer payment
     */
    public function reject($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);
        if ($this->user_role !== 'super_admin') $this->error('Acces refuse', 403);

        $payment = $this->db->where('id', $id)->get('subscription_payments')->row();
        if (!$payment) $this->error('Paiement introuvable', 404);
        if (!in_array($payment->status, ['pending', 'pending_verification'])) $this->error('Deja traite', 400);

        $input = $this->get_input();
        $notes = $input['notes'] ?? 'Rejete par l\'administrateur';

        $this->db->where('id', $id)->update('subscription_payments', [
            'status'  => 'rejected',
            'notes'   => $notes,
        ]);

        $this->success(null, 'Paiement rejete');
    }

    /**
     * GET /api/subscription-payments/all
     * Super admin views all payments
     */
    public function all()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);
        if ($this->user_role !== 'super_admin') $this->error('Acces refuse', 403);

        $limit = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $status = $this->input->get('status');

        $this->db->select('sp.*, p.name as plan_name, c.name as company_name, u.firstname, u.lastname, u.email')
            ->from('subscription_payments sp')
            ->join('plans p', 'p.id = sp.plan_id')
            ->join('companies c', 'c.id = sp.company_id')
            ->join('users u', 'u.id = sp.created_by', 'left');

        if ($status) $this->db->where('sp.status', $status);

        $total = $this->db->count_all_results('', false);
        $payments = $this->db->order_by('sp.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();

        $this->success([
            'data'  => $payments,
            'total' => $total,
        ]);
    }

    /**
     * GET /api/subscription-payments/bank-info
     * Get super admin bank details for wire transfer
     */
    public function bank_info()
    {
        $bank_info = $this->db->select('bank_name, bank_iban, bank_bic, bank_holder')
            ->where('id', 1)->get('companies')->row();

        $this->success($bank_info);
    }

    private function activatePlanForCompany($company_id, $plan_id, $billing_cycle)
    {
        $plan = $this->Plan_model->get($plan_id);
        if (!$plan) return;

        $this->db->where('company_id', $company_id)->update('subscriptions', [
            'plan_id'       => $plan_id,
            'status'        => 'active',
            'billing_cycle' => $billing_cycle,
        ]);

        // Sync modules
        $modules = json_decode($plan->modules, true) ?? [];
        $this->db->where('company_id', $company_id)->delete('company_modules');

        foreach ($modules as $module) {
            $this->db->insert('company_modules', [
                'company_id'  => $company_id,
                'module_code' => $module,
                'enabled'     => 1,
            ]);
        }

        // Add agenda module always
        $exists = $this->db->where('company_id', $company_id)
            ->where('module_code', 'agenda')
            ->get('company_modules')->num_rows();
        if (!$exists) {
            $this->db->insert('company_modules', [
                'company_id'  => $company_id,
                'module_code' => 'agenda',
                'enabled'     => 1,
            ]);
        }
    }
}
