<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Payments extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Payment_model');
        $this->load->model('Invoice_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $search = trim((string) $this->input->get('search'));
        $invoice_id = $this->input->get('invoice_id');
        $payment_method = trim((string) $this->input->get('payment_method'));
        $date_from = $this->input->get('date_from');
        $date_to = $this->input->get('date_to');
        $limit = max(1, (int) ($this->input->get('limit') ?: 20));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $order = trim((string) ($this->input->get('sort') ?: 'id'));
        $dir = strtoupper(trim((string) ($this->input->get('dir') ?: 'DESC')));

        $sortable = ['id', 'amount', 'payment_date', 'payment_method', 'created_at'];
        if (!in_array($order, $sortable, true)) $order = 'id';
        if (!in_array($dir, ['ASC', 'DESC'], true)) $dir = 'DESC';

        $this->db->select('p.*, i.number as invoice_number, i.total as invoice_total, i.status as invoice_status,
            c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company,
            s.name as supplier_name');
        $this->db->from('payments p');
        $this->db->join('invoices i', 'i.id = p.invoice_id', 'left');
        $this->db->join('clients c', 'c.id = i.client_id', 'left');
        $this->db->join('suppliers s', 's.id = i.supplier_id', 'left');
        $this->db->where('p.company_id', $this->company_id);

        if ($invoice_id !== null && $invoice_id !== '') {
            $this->db->where('p.invoice_id', $invoice_id);
        }

        if ($payment_method !== '') {
            $this->db->where('p.payment_method', $payment_method);
        }

        if ($date_from !== null && $date_from !== '') {
            $this->db->where('p.payment_date >=', $date_from);
        }

        if ($date_to !== null && $date_to !== '') {
            $this->db->where('p.payment_date <=', $date_to);
        }

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('i.number', $search);
            $this->db->or_like('p.reference', $search);
            $this->db->or_like('c.firstname', $search);
            $this->db->or_like('c.lastname', $search);
            $this->db->or_like('s.name', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('', false);
        $this->db->order_by($order, $dir);
        $payments = $this->db->get('', $limit, $offset)->result();

        $this->success(['data' => $payments, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $payment = $this->Payment_model->get($id);
        if (!$payment || $payment->company_id != $this->company_id) {
            $this->error('Paiement introuvable', 404);
        }

        $this->db->select('i.number as invoice_number, i.total as invoice_total');
        $this->db->join('invoices i', 'i.id = p.invoice_id', 'left');
        $payment = $this->db->where('p.id', $id)->get('payments p')->row();

        $this->success($payment);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();

        if (empty($input['invoice_id'])) $this->error('Facture requise');
        if (empty($input['amount']) || (float) $input['amount'] <= 0) $this->error('Montant invalide');
        if (empty($input['payment_date'])) $this->error('Date de paiement requise');

        $invoice = $this->Invoice_model->get($input['invoice_id']);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        if ($invoice->status === 'cancelled') {
            $this->error('Impossible d\'ajouter un paiement a une facture annulee');
        }

        $amount = round((float) $input['amount'], 2);
        $total_paid = $this->Payment_model->get_total_paid($invoice->id);
        $invoice_total = (float) $invoice->total;
        $remaining = max(0, $invoice_total - $total_paid);

        if ($amount > $remaining + 0.01) {
            $this->error('Le montant depasse le reste a payer (' . number_format($remaining, 2, '.', '') . ' TND)');
        }

        $data = [
            'company_id' => $this->company_id,
            'invoice_id' => intval($input['invoice_id']),
            'amount' => $amount,
            'payment_date' => $input['payment_date'],
            'payment_method' => $input['payment_method'] ?? 'bank_transfer',
            'reference' => trim($input['reference'] ?? ''),
            'notes' => trim($input['notes'] ?? ''),
            'created_by' => $this->user_id,
        ];

        $id = $this->Payment_model->create($data);

        $this->update_invoice_status($invoice->id);

        $this->success($this->Payment_model->get($id), 'Paiement enregistre');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $payment = $this->Payment_model->get($id);
        if (!$payment || $payment->company_id != $this->company_id) {
            $this->error('Paiement introuvable', 404);
        }

        $invoice_id = $payment->invoice_id;
        $this->Payment_model->delete($id);

        $this->update_invoice_status($invoice_id);

        $this->success(null, 'Paiement supprime');
    }

    public function invoice_payments($invoice_id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $invoice = $this->Invoice_model->get($invoice_id);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        $payments = $this->Payment_model->get_by_invoice($invoice_id);
        $summary = $this->Payment_model->get_invoice_payments_summary($invoice_id);

        $this->success(['payments' => $payments, 'summary' => $summary]);
    }

    public function invoice_summary($invoice_id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $invoice = $this->Invoice_model->get($invoice_id);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        $summary = $this->Payment_model->get_invoice_payments_summary($invoice_id);
        $this->success($summary);
    }

    private function update_invoice_status($invoice_id)
    {
        $invoice = $this->Invoice_model->get($invoice_id);
        if (!$invoice) return;

        $total_paid = $this->Payment_model->get_total_paid($invoice_id);
        $invoice_total = (float) $invoice->total;

        if ($total_paid >= $invoice_total) {
            $update = ['status' => 'paid', 'paid_date' => date('Y-m-d')];
        } elseif ($total_paid > 0 && $invoice->status === 'draft') {
            $update = ['status' => 'pending'];
        } else {
            return;
        }

        $this->Invoice_model->update($invoice_id, $update);
    }
}
