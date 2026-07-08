<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Admin extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->library('Auth_lib');
        $this->load->model('Company_model');
        $this->load->model('Plan_model');
        $this->load->model('User_model');
        $this->load->model('Subscription_model');
    }

    private function guard()
    {
        if (!$this->auth_lib->validate_token() || $this->user_role !== 'super_admin') {
            $this->error('Acces reserve au super administrateur', 403);
        }
    }

    // ─── Dashboard ────────────────────────────────────────────

    public function dashboard()
    {
        $this->guard();

        $total_companies = $this->db->count_all('companies');
        $active_companies = $this->db->where('active', 1)->count_all_results('companies');
        $total_users = $this->db->count_all('users');
        $total_plans = $this->db->where('active', 1)->count_all_results('plans');
        $active_subscriptions = $this->db->where_in('status', ['active', 'trialing'])->count_all_results('subscriptions');
        $total_payments = $this->db->count_all_results('subscription_payments');
        $completed_payments = $this->db->where('status', 'completed')->count_all_results('subscription_payments');
        $pending_payments = $this->db->where_in('status', ['pending', 'pending_verification'])->count_all_results('subscription_payments');

        $revenue = $this->db->select_sum('amount')->where('status', 'completed')->get('subscription_payments')->row()->amount ?? 0;

        $recent_companies = $this->db->order_by('created_at', 'DESC')->limit(5)->get('companies')->result();

        $this->success([
            'total_companies'      => (int) $total_companies,
            'active_companies'     => (int) $active_companies,
            'total_users'          => (int) $total_users,
            'total_plans'          => (int) $total_plans,
            'active_subscriptions' => (int) $active_subscriptions,
            'total_payments'       => (int) $total_payments,
            'completed_payments'   => (int) $completed_payments,
            'pending_payments'     => (int) $pending_payments,
            'revenue'              => (float) ($revenue ?: 0),
            'recent_companies'     => $recent_companies,
        ]);
    }

    // ─── Users Management ─────────────────────────────────────

    public function users()
    {
        $this->guard();

        $limit  = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $search = $this->input->get('search');
        $role   = $this->input->get('role');
        $company_id = $this->input->get('company_id');

        $this->db->select('u.*, c.name as company_name')
            ->from('users u')
            ->join('companies c', 'c.id = u.company_id');

        if ($search) {
            $this->db->group_start();
            $this->db->like('u.firstname', $search);
            $this->db->or_like('u.lastname', $search);
            $this->db->or_like('u.email', $search);
            $this->db->group_end();
        }
        if ($role) $this->db->where('u.role', $role);
        if ($company_id) $this->db->where('u.company_id', $company_id);

        $total = $this->db->count_all_results('', false);
        $users = $this->db->order_by('u.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();

        foreach ($users as $u) unset($u->password);

        $this->success(['data' => $users, 'total' => $total]);
    }

    public function create_user()
    {
        $this->guard();
        $input = $this->get_input();

        $this->load->library('form_validation');
        if (empty($input['firstname'])) $this->error('Prenom requis');
        if (empty($input['lastname'])) $this->error('Nom requis');
        if (empty($input['email'])) $this->error('Email requis');
        if (empty($input['password'])) $this->error('Mot de passe requis');
        if (empty($input['company_id'])) $this->error('Societe requise');

        $exists = $this->User_model->get_by_email($input['email'], $input['company_id']);
        if ($exists) $this->error('Email deja utilise dans cette societe');

        $data = [
            'company_id' => (int) $input['company_id'],
            'uuid'       => uuid_v4(),
            'firstname'  => $input['firstname'],
            'lastname'   => $input['lastname'],
            'email'      => $input['email'],
            'password'   => password_hash($input['password'], PASSWORD_BCRYPT),
            'role'       => $input['role'] ?? 'employee',
            'phone'      => $input['phone'] ?? '',
            'active'     => isset($input['active']) ? (int) $input['active'] : 1,
        ];

        $id = $this->User_model->create($data);
        $user = $this->User_model->get($id);
        unset($user->password);

        $this->success($user, 'Utilisateur cree');
    }

    public function update_user($id)
    {
        $this->guard();
        $user = $this->User_model->get($id);
        if (!$user) $this->error('Utilisateur introuvable', 404);

        $input = $this->get_input();
        $data = [];
        foreach (['firstname', 'lastname', 'email', 'role', 'phone', 'active'] as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }
        if (!empty($input['password'])) {
            $data['password'] = password_hash($input['password'], PASSWORD_BCRYPT);
        }

        if (empty($data)) $this->error('Aucune donnee a modifier');
        $this->User_model->update($id, $data);

        $updated = $this->User_model->get($id);
        unset($updated->password);
        $this->success($updated, 'Utilisateur mis a jour');
    }

    public function delete_user($id)
    {
        $this->guard();
        $user = $this->User_model->get($id);
        if (!$user) $this->error('Utilisateur introuvable', 404);
        if ($user->id === (int) $this->user_id) $this->error('Impossible de supprimer votre propre compte');

        $this->User_model->delete($id);
        $this->success(null, 'Utilisateur supprime');
    }

    // ─── Plans Management ─────────────────────────────────────

    public function all_plans()
    {
        $this->guard();
        $limit  = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));

        $total = $this->db->count_all_results('plans');
        $plans = $this->db->order_by('price_monthly', 'ASC')
            ->limit($limit, $offset)
            ->get('plans')
            ->result();

        $this->success(['data' => $plans, 'total' => $total]);
    }

    public function create_plan()
    {
        $this->guard();
        $input = $this->get_input();

        if (empty($input['name'])) $this->error('Nom requis');
        if (empty($input['code'])) $this->error('Code requis');

        $exists = $this->db->where('code', $input['code'])->get('plans')->row();
        if ($exists) $this->error('Ce code plan existe deja');

        $data = [
            'name'           => $input['name'],
            'code'           => $input['code'],
            'description'    => $input['description'] ?? '',
            'price_monthly'  => (float) ($input['price_monthly'] ?? 0),
            'price_yearly'   => (float) ($input['price_yearly'] ?? 0),
            'max_users'      => (int) ($input['max_users'] ?? 1),
            'max_clients'    => (int) ($input['max_clients'] ?? 0),
            'max_employees'  => (int) ($input['max_employees'] ?? 0),
            'max_invoices'   => (int) ($input['max_invoices'] ?? 0),
            'modules'        => json_encode($input['modules'] ?? []),
            'features'       => json_encode($input['features'] ?? []),
            'active'         => isset($input['active']) ? (int) $input['active'] : 1,
        ];

        $id = $this->Plan_model->create($data);
        $plan = $this->Plan_model->get($id);
        $plan->modules = json_decode($plan->modules);
        $plan->features = json_decode($plan->features);
        $this->success($plan, 'Plan cree');
    }

    public function update_plan($id)
    {
        $this->guard();
        $plan = $this->Plan_model->get($id);
        if (!$plan) $this->error('Plan introuvable', 404);

        $input = $this->get_input();
        $data = [];
        foreach (['name', 'code', 'description', 'price_monthly', 'price_yearly', 'max_users', 'max_clients', 'max_employees', 'max_invoices', 'active'] as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }
        if (isset($input['modules'])) $data['modules'] = json_encode($input['modules']);
        if (isset($input['features'])) $data['features'] = json_encode($input['features']);

        if (empty($data)) $this->error('Aucune donnee a modifier');
        if (isset($data['code'])) {
            $exists = $this->db->where('code', $data['code'])->where('id !=', $id)->get('plans')->row();
            if ($exists) $this->error('Ce code plan est deja utilise');
        }

        $this->Plan_model->update($id, $data);
        $updated = $this->Plan_model->get($id);
        $updated->modules = json_decode($updated->modules);
        $updated->features = json_decode($updated->features);
        $this->success($updated, 'Plan mis a jour');
    }

    public function delete_plan($id)
    {
        $this->guard();
        $plan = $this->Plan_model->get($id);
        if (!$plan) $this->error('Plan introuvable', 404);

        $used = $this->db->where('plan_id', $id)->get('subscriptions')->num_rows();
        if ($used > 0) $this->error('Ce plan est utilise par des abonnements. Desactivez-le plutot.');

        $this->Plan_model->delete($id);
        $this->success(null, 'Plan supprime');
    }

    // ─── Companies Management ─────────────────────────────────

    public function all_companies()
    {
        $this->guard();

        $limit  = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $search = $this->input->get('search');

        $this->db->select('c.*, s.plan_id, p.name as plan_name, s.status as sub_status, s.billing_cycle');
        $this->db->from('companies c');
        $this->db->join('subscriptions s', 's.company_id = c.id', 'left');
        $this->db->join('plans p', 'p.id = s.plan_id', 'left');

        if ($search) {
            $this->db->group_start();
            $this->db->like('c.name', $search);
            $this->db->or_like('c.email', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('', false);
        $companies = $this->db->order_by('c.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();

        // Attach user count for each
        foreach ($companies as $c) {
            $c->user_count = $this->db->where('company_id', $c->id)->count_all_results('users');
        }

        $this->success(['data' => $companies, 'total' => $total]);
    }

    public function toggle_company($id)
    {
        $this->guard();
        $company = $this->db->where('id', $id)->get('companies')->row();
        if (!$company) $this->error('Societe introuvable', 404);

        $new_status = $company->active ? 0 : 1;
        $this->db->where('id', $id)->update('companies', ['active' => $new_status]);

        $this->success(['active' => $new_status], $new_status ? 'Societe activee' : 'Societe desactivee');
    }

    public function delete_company($id)
    {
        $this->guard();
        if ((int) $id === 1) $this->error('Impossible de supprimer la societe principale');

        $company = $this->db->where('id', $id)->get('companies')->row();
        if (!$company) $this->error('Societe introuvable', 404);

        $this->db->where('company_id', $id)->delete('company_modules');
        $this->db->where('company_id', $id)->delete('subscriptions');
        $this->db->where('company_id', $id)->delete('subscription_payments');
        $this->db->where('company_id', $id)->delete('users');
        $this->Company_model->delete($id);

        $this->success(null, 'Societe et toutes ses donnees supprimees');
    }

    // ─── Audit Log ────────────────────────────────────────────

    public function audit_logs()
    {
        $this->guard();
        $limit  = max(1, (int) ($this->input->get('limit') ?: 100));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $action = $this->input->get('action');

        $this->db->from('audit_logs');
        if ($action) $this->db->where('action', $action);

        $total = $this->db->count_all_results('', false);
        $logs = $this->db->order_by('created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();

        $this->success(['data' => $logs, 'total' => $total]);
    }

    // ─── Notifications ────────────────────────────────────────

    public function notifications()
    {
        $this->guard();
        $notifications = $this->db->order_by('created_at', 'DESC')->limit(50)->get('notifications')->result();
        $this->success($notifications);
    }

    public function create_notification()
    {
        $this->guard();
        $input = $this->get_input();
        if (empty($input['title']) || empty($input['message'])) $this->error('Titre et message requis');

        $this->db->insert('notifications', [
            'title'      => $input['title'],
            'message'    => $input['message'],
            'type'       => $input['type'] ?? 'info',
            'target'     => $input['target'] ?? 'all',
            'target_id'  => $input['target_id'] ?? null,
            'created_by' => $this->user_id,
        ]);

        $this->log_action('create_notification', 'notifications', $this->db->insert_id(), ['title' => $input['title']]);
        $this->success(null, 'Notification envoyee');
    }

    // ─── Support Tickets ──────────────────────────────────────

    public function tickets()
    {
        $this->guard();
        $limit  = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $status = $this->input->get('status');

        $this->db->select('t.*, c.name as company_name, u.firstname, u.lastname, u.email')
            ->from('support_tickets t')
            ->join('companies c', 'c.id = t.company_id')
            ->join('users u', 'u.id = t.user_id');

        if ($status) $this->db->where('t.status', $status);

        $total = $this->db->count_all_results('', false);
        $tickets = $this->db->order_by('t.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();

        foreach ($tickets as $t) {
            $t->message_count = $this->db->where('ticket_id', $t->id)->count_all_results('ticket_messages');
        }

        $this->success(['data' => $tickets, 'total' => $total]);
    }

    public function ticket_detail($id)
    {
        $this->guard();
        $ticket = $this->db->select('t.*, c.name as company_name, u.firstname, u.lastname, u.email')
            ->from('support_tickets t')
            ->join('companies c', 'c.id = t.company_id')
            ->join('users u', 'u.id = t.user_id')
            ->where('t.id', $id)
            ->get()->row();
        if (!$ticket) $this->error('Ticket introuvable', 404);

        $messages = $this->db->select('tm.*, u.firstname, u.lastname')
            ->from('ticket_messages tm')
            ->join('users u', 'u.id = tm.user_id')
            ->where('tm.ticket_id', $id)
            ->order_by('tm.created_at', 'ASC')
            ->get()->result();

        $ticket->messages = $messages;
        $this->success($ticket);
    }

    public function update_ticket($id)
    {
        $this->guard();
        $ticket = $this->db->where('id', $id)->get('support_tickets')->row();
        if (!$ticket) $this->error('Ticket introuvable', 404);

        $input = $this->get_input();
        $data = [];
        foreach (['status', 'priority', 'assigned_to', 'category'] as $f) {
            if (isset($input[$f])) $data[$f] = $input[$f];
        }
        if (isset($input['status']) && in_array($input['status'], ['resolved', 'closed'])) {
            $data['resolved_at'] = date('Y-m-d H:i:s');
        }

        if (!empty($data)) {
            $this->db->where('id', $id)->update('support_tickets', $data);
        }

        // Add admin reply if message provided
        if (!empty($input['message'])) {
            $this->db->insert('ticket_messages', [
                'ticket_id'  => $id,
                'user_id'    => $this->user_id,
                'message'    => $input['message'],
                'is_admin'   => 1,
            ]);
        }

        $this->log_action('update_ticket', 'support_tickets', $id, ['status' => $data['status'] ?? null]);
        $this->success(null, 'Ticket mis a jour');
    }

    // ─── Platform Invoices ────────────────────────────────────

    public function platform_invoices()
    {
        $this->guard();
        $limit  = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $status = $this->input->get('status');

        $this->db->select('i.*, c.name as company_name')
            ->from('platform_invoices i')
            ->join('companies c', 'c.id = i.company_id');

        if ($status) $this->db->where('i.status', $status);

        $total = $this->db->count_all_results('', false);
        $invoices = $this->db->order_by('i.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();

        $this->success(['data' => $invoices, 'total' => $total]);
    }

    public function create_platform_invoice()
    {
        $this->guard();
        $input = $this->get_input();
        if (empty($input['company_id']) || empty($input['amount'])) $this->error('Societe et montant requis');

        $number = 'INV-PF-' . date('Ymd') . '-' . strtoupper(substr(md5(uniqid()), 0, 6));
        $tax = (float) ($input['tax_amount'] ?? 0);
        $total = (float) $input['amount'] + $tax;

        $this->db->insert('platform_invoices', [
            'company_id'              => (int) $input['company_id'],
            'subscription_payment_id' => !empty($input['payment_id']) ? (int) $input['payment_id'] : null,
            'number'                  => $number,
            'amount'                  => (float) $input['amount'],
            'tax_amount'              => $tax,
            'total_amount'            => $total,
            'status'                  => 'draft',
            'due_date'                => $input['due_date'] ?? date('Y-m-d', strtotime('+30 days')),
            'notes'                   => $input['notes'] ?? '',
            'created_by'              => $this->user_id,
        ]);

        $id = $this->db->insert_id();
        $this->log_action('create_platform_invoice', 'platform_invoices', $id, ['number' => $number, 'company_id' => $input['company_id']]);
        $this->success(['id' => $id, 'number' => $number], 'Facture creee');
    }

    public function update_platform_invoice($id)
    {
        $this->guard();
        $invoice = $this->db->where('id', $id)->get('platform_invoices')->row();
        if (!$invoice) $this->error('Facture introuvable', 404);

        $input = $this->get_input();
        $data = [];
        foreach (['status', 'amount', 'tax_amount', 'due_date', 'notes'] as $f) {
            if (isset($input[$f])) $data[$f] = $input[$f];
        }
        if (isset($data['amount']) || isset($data['tax_amount'])) {
            $data['total_amount'] = (float) ($data['amount'] ?? $invoice->amount) + (float) ($data['tax_amount'] ?? $invoice->tax_amount);
        }
        if (!empty($data['status']) && $data['status'] === 'paid' && !$invoice->paid_at) {
            $data['paid_at'] = date('Y-m-d H:i:s');
        }

        $this->db->where('id', $id)->update('platform_invoices', $data);
        $this->success(null, 'Facture mise a jour');
    }

    // ─── Coupons ──────────────────────────────────────────────

    public function coupons()
    {
        $this->guard();
        $coupons = $this->db->select('c.*, p.name as plan_name')
            ->from('coupons c')
            ->join('plans p', 'p.id = c.plan_id', 'left')
            ->order_by('c.created_at', 'DESC')
            ->limit(100)
            ->get()
            ->result();
        $this->success($coupons);
    }

    public function create_coupon()
    {
        $this->guard();
        $input = $this->get_input();
        if (empty($input['code']) || empty($input['discount_value'])) $this->error('Code et valeur requis');

        $exists = $this->db->where('code', $input['code'])->get('coupons')->row();
        if ($exists) $this->error('Ce code coupon existe deja');

        $this->db->insert('coupons', [
            'code'           => strtoupper($input['code']),
            'description'    => $input['description'] ?? '',
            'discount_type'  => $input['discount_type'] ?? 'percentage',
            'discount_value' => (float) $input['discount_value'],
            'max_uses'       => !empty($input['max_uses']) ? (int) $input['max_uses'] : null,
            'min_amount'     => !empty($input['min_amount']) ? (float) $input['min_amount'] : null,
            'plan_id'        => !empty($input['plan_id']) ? (int) $input['plan_id'] : null,
            'valid_from'     => $input['valid_from'] ?? date('Y-m-d'),
            'valid_until'    => $input['valid_until'] ?? null,
            'active'         => isset($input['active']) ? (int) $input['active'] : 1,
            'created_by'     => $this->user_id,
        ]);

        $id = $this->db->insert_id();
        $this->log_action('create_coupon', 'coupons', $id, ['code' => $input['code']]);
        $this->success(null, 'Coupon cree');
    }

    public function update_coupon($id)
    {
        $this->guard();
        $coupon = $this->db->where('id', $id)->get('coupons')->row();
        if (!$coupon) $this->error('Coupon introuvable', 404);

        $input = $this->get_input();
        $data = [];
        foreach (['description', 'discount_type', 'discount_value', 'max_uses', 'min_amount', 'plan_id', 'valid_from', 'valid_until', 'active'] as $f) {
            if (isset($input[$f])) $data[$f] = $input[$f];
        }

        $this->db->where('id', $id)->update('coupons', $data);
        $this->success(null, 'Coupon mis a jour');
    }

    // ─── Email Templates ──────────────────────────────────────

    public function email_templates()
    {
        $this->guard();
        $templates = $this->db->order_by('name', 'ASC')->get('email_templates')->result();
        $this->success($templates);
    }

    public function update_email_template($id)
    {
        $this->guard();
        $template = $this->db->where('id', $id)->get('email_templates')->row();
        if (!$template) $this->error('Template introuvable', 404);

        $input = $this->get_input();
        $data = [];
        foreach (['subject', 'body', 'active'] as $f) {
            if (isset($input[$f])) $data[$f] = $input[$f];
        }

        $this->db->where('id', $id)->update('email_templates', $data);
        $this->success(null, 'Template mis a jour');
    }

    // ─── Feature Flags ────────────────────────────────────────

    public function feature_flags()
    {
        $this->guard();
        $target_type = $this->input->get('target_type') ?: 'global';
        $target_id   = $this->input->get('target_id');

        $this->db->from('feature_flags')->where('target_type', $target_type);
        if ($target_id) $this->db->where('target_id', $target_id);
        $flags = $this->db->order_by('name', 'ASC')->get()->result();

        $this->success($flags);
    }

    public function toggle_feature_flag($id)
    {
        $this->guard();
        $flag = $this->db->where('id', $id)->get('feature_flags')->row();
        if (!$flag) $this->error('Flag introuvable', 404);

        $new = $flag->enabled ? 0 : 1;
        $this->db->where('id', $id)->update('feature_flags', ['enabled' => $new]);
        $this->log_action('toggle_feature_flag', 'feature_flags', $id, ['code' => $flag->code, 'new_status' => $new]);
        $this->success(['enabled' => $new], $new ? 'Fonctionnalite activee' : 'Fonctionnalite desactivee');
    }

    public function create_feature_flag()
    {
        $this->guard();
        $input = $this->get_input();
        if (empty($input['code']) || empty($input['name'])) $this->error('Code et nom requis');

        $exists = $this->db->where('code', $input['code'])->where('target_type', $input['target_type'] ?? 'global')
            ->where('target_id', $input['target_id'] ?? 0)->get('feature_flags')->row();
        if ($exists) $this->error('Ce flag existe deja');

        $this->db->insert('feature_flags', [
            'code'        => $input['code'],
            'name'        => $input['name'],
            'description' => $input['description'] ?? '',
            'enabled'     => isset($input['enabled']) ? (int) $input['enabled'] : 1,
            'target_type' => $input['target_type'] ?? 'global',
            'target_id'   => $input['target_id'] ?? 0,
            'created_by'  => $this->user_id,
        ]);

        $this->success(null, 'Flag cree');
    }

    // ─── API Tokens ───────────────────────────────────────────

    public function api_tokens()
    {
        $this->guard();
        $tokens = $this->db->select('t.*, c.name as company_name')
            ->from('api_tokens t')
            ->join('companies c', 'c.id = t.company_id')
            ->order_by('t.created_at', 'DESC')
            ->limit(100)
            ->get()
            ->result();

        foreach ($tokens as $t) {
            $t->token = substr($t->token, 0, 12) . '...';
        }

        $this->success($tokens);
    }

    public function create_api_token()
    {
        $this->guard();
        $input = $this->get_input();
        if (empty($input['company_id']) || empty($input['name'])) $this->error('Societe et nom requis');

        $token = bin2hex(random_bytes(32));

        $this->db->insert('api_tokens', [
            'company_id'  => (int) $input['company_id'],
            'name'        => $input['name'],
            'token'       => $token,
            'permissions' => json_encode($input['permissions'] ?? ['read']),
            'expires_at'  => $input['expires_at'] ?? null,
            'created_by'  => $this->user_id,
        ]);

        $id = $this->db->insert_id();
        $this->log_action('create_api_token', 'api_tokens', $id, ['name' => $input['name'], 'company_id' => $input['company_id']]);
        $this->success(['id' => $id, 'token' => $token, 'name' => $input['name']], 'Token cree');
    }

    public function revoke_api_token($id)
    {
        $this->guard();
        $this->db->where('id', $id)->update('api_tokens', ['active' => 0]);
        $this->success(null, 'Token revoque');
    }

    // ─── Maintenance ──────────────────────────────────────────

    public function maintenance_status()
    {
        $this->guard();
        $active = $this->db->where('ended_at', null)->order_by('id', 'DESC')->limit(1)->get('maintenance_logs')->row();
        $history = $this->db->order_by('created_at', 'DESC')->limit(10)->get('maintenance_logs')->result();
        $this->success(['active' => $active, 'history' => $history]);
    }

    public function toggle_maintenance()
    {
        $this->guard();
        $active = $this->db->where('ended_at', null)->order_by('id', 'DESC')->limit(1)->get('maintenance_logs')->row();
        $input = $this->get_input();

        if ($active) {
            $this->db->where('id', $active->id)->update('maintenance_logs', [
                'ended_at' => date('Y-m-d H:i:s'),
            ]);
            $this->log_action('end_maintenance', 'maintenance_logs', $active->id, []);
            $this->success(null, 'Mode maintenance desactive');
        } else {
            $this->db->insert('maintenance_logs', [
                'message'    => $input['message'] ?? 'Maintenance planifiee',
                'started_at' => date('Y-m-d H:i:s'),
                'created_by' => $this->user_id,
            ]);
            $id = $this->db->insert_id();
            $this->log_action('start_maintenance', 'maintenance_logs', $id, ['message' => $input['message'] ?? '']);
            $this->success(null, 'Mode maintenance active');
        }
    }

    // ─── Advanced Reports ─────────────────────────────────────

    public function reports()
    {
        $this->guard();

        // MRR (Monthly Recurring Revenue)
        $mrr = $this->db->select_sum('amount')
            ->where('status', 'completed')
            ->where('paid_at >=', date('Y-m-d', strtotime('-30 days')))
            ->get('subscription_payments')->row()->amount ?? 0;

        // Churn: companies that canceled vs total
        $total_subs = $this->db->count_all_results('subscriptions');
        $canceled = $this->db->where('status', 'canceled')->count_all_results('subscriptions');
        $churn_rate = $total_subs > 0 ? round(($canceled / $total_subs) * 100, 1) : 0;

        // Monthly growth (companies per month last 6 months)
        $monthly_growth = $this->db
            ->select("DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count")
            ->from('companies')
            ->where('created_at >=', date('Y-m-d', strtotime('-6 months')))
            ->group_by("DATE_FORMAT(created_at, '%Y-%m')")
            ->order_by('month', 'ASC')
            ->get()->result();

        // Revenue by month (last 6 months)
        $revenue_by_month = $this->db
            ->select("DATE_FORMAT(paid_at, '%Y-%m') as month, SUM(amount) as total")
            ->from('subscription_payments')
            ->where('status', 'completed')
            ->where('paid_at >=', date('Y-m-d', strtotime('-6 months')))
            ->group_by("DATE_FORMAT(paid_at, '%Y-%m')")
            ->order_by('month', 'ASC')
            ->get()->result();

        // Plan distribution
        $plan_distribution = $this->db
            ->select('p.name, p.code, COUNT(*) as count')
            ->from('subscriptions s')
            ->join('plans p', 'p.id = s.plan_id')
            ->where_in('s.status', ['active', 'trialing'])
            ->group_by('s.plan_id')
            ->get()->result();

        // Payment methods breakdown
        $payment_methods = $this->db
            ->select('payment_method, COUNT(*) as count, SUM(amount) as total')
            ->from('subscription_payments')
            ->where('status', 'completed')
            ->group_by('payment_method')
            ->get()->result();

        // Open tickets count
        $open_tickets = $this->db->where_in('status', ['open', 'in_progress'])->count_all_results('support_tickets');

        $this->success([
            'mrr'              => (float) ($mrr ?: 0),
            'churn_rate'       => $churn_rate,
            'canceled_subs'    => (int) $canceled,
            'total_subs'       => (int) $total_subs,
            'monthly_growth'   => $monthly_growth,
            'revenue_by_month' => $revenue_by_month,
            'plan_distribution' => $plan_distribution,
            'payment_methods'  => $payment_methods,
            'open_tickets'     => (int) $open_tickets,
        ]);
    }

    // ─── Helper: log admin actions ────────────────────────────

    private function log_action($action, $entity_type = null, $entity_id = null, $details = [])
    {
        $this->db->insert('audit_logs', [
            'user_id'     => $this->user_id,
            'user_email'  => $this->input->get_request_header('Authorization') ? 'admin' : '',
            'action'      => $action,
            'entity_type' => $entity_type,
            'entity_id'   => $entity_id,
            'details'     => json_encode($details),
            'ip_address'  => $this->input->ip_address(),
        ]);
    }

    // ─── Settings / Bank Info ─────────────────────────────────

    public function settings()
    {
        $this->guard();
        $company = $this->db->select('name, email, phone, address, bank_name, bank_iban, bank_bic, bank_holder, currency, timezone, locale')
            ->where('id', 1)->get('companies')->row();

        $this->success($company);
    }

    public function update_settings()
    {
        $this->guard();
        $input = $this->get_input();
        $allowed = ['bank_name', 'bank_iban', 'bank_bic', 'bank_holder', 'name', 'email', 'phone', 'address', 'currency', 'timezone', 'locale'];

        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        if (empty($data)) $this->error('Aucune donnee a modifier');
        $this->db->where('id', 1)->update('companies', $data);
        $this->success(null, 'Parametres mis a jour');
    }
}
