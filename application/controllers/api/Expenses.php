<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Expenses extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Expense_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expenses') || !$this->db->table_exists('expense_categories')) {
            $this->success(['data' => [], 'total' => 0]);
        }

        $search = trim((string) $this->input->get('search'));
        $category_id = $this->input->get('category_id');
        $payment_method = trim((string) $this->input->get('payment_method'));
        $date_from = $this->input->get('date_from');
        $date_to = $this->input->get('date_to');
        $limit = max(1, (int) ($this->input->get('limit') ?: 20));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $order = trim((string) ($this->input->get('sort') ?: 'id'));
        $dir = strtoupper(trim((string) ($this->input->get('dir') ?: 'DESC')));

        $sortable = ['id', 'amount', 'expense_date', 'payment_method', 'created_at'];
        if (!in_array($order, $sortable, true)) $order = 'id';
        if (!in_array($dir, ['ASC', 'DESC'], true)) $dir = 'DESC';

        $this->db->select('e.*, ec.name as category_name, u.firstname as created_by_firstname, u.lastname as created_by_lastname');
        $this->db->from('expenses e');
        $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');
        $this->db->join('users u', 'u.id = e.created_by', 'left');
        $this->db->where('e.company_id', $this->company_id);

        if ($category_id !== null && $category_id !== '') {
            $this->db->where('e.category_id', $category_id);
        }

        if ($payment_method !== '') {
            $this->db->where('e.payment_method', $payment_method);
        }

        if ($date_from !== null && $date_from !== '') {
            $this->db->where('e.expense_date >=', $date_from);
        }

        if ($date_to !== null && $date_to !== '') {
            $this->db->where('e.expense_date <=', $date_to);
        }

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('e.description', $search);
            $this->db->or_like('e.reference', $search);
            $this->db->or_like('ec.name', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('', false);
        $this->db->order_by($order, $dir);
        $expenses = $this->db->get('', $limit, $offset)->result();

        $this->success(['data' => $expenses, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expenses') || !$this->db->table_exists('expense_categories')) {
            $this->error('Module depenses non initialise', 503);
        }

        $expense = $this->Expense_model->get($id);
        if (!$expense || $expense->company_id != $this->company_id) {
            $this->error('Depense introuvable', 404);
        }

        $this->db->select('e.*, ec.name as category_name');
        $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');
        $expense = $this->db->where('e.id', $id)->get('expenses e')->row();

        $this->success($expense);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expenses') || !$this->db->table_exists('expense_categories')) {
            $this->error('Module depenses non initialise', 503);
        }

        $input = $this->get_input();

        if (empty($input['description'])) $this->error('Description requise');
        if (empty($input['amount']) || (float) $input['amount'] <= 0) $this->error('Montant invalide');
        if (empty($input['expense_date'])) $this->error('Date requise');

        $data = [
            'company_id' => $this->company_id,
            'category_id' => !empty($input['category_id']) ? intval($input['category_id']) : null,
            'description' => trim($input['description']),
            'amount' => round((float) $input['amount'], 2),
            'expense_date' => $input['expense_date'],
            'payment_method' => $input['payment_method'] ?? 'cash',
            'reference' => trim($input['reference'] ?? ''),
            'notes' => trim($input['notes'] ?? ''),
            'created_by' => $this->user_id,
        ];

        $id = $this->Expense_model->create($data);
        $this->success($this->Expense_model->get($id), 'Depense enregistree');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expenses') || !$this->db->table_exists('expense_categories')) {
            $this->error('Module depenses non initialise', 503);
        }

        $expense = $this->Expense_model->get($id);
        if (!$expense || $expense->company_id != $this->company_id) {
            $this->error('Depense introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['category_id', 'description', 'amount', 'expense_date', 'payment_method', 'reference', 'notes'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) {
                if ($field === 'amount') {
                    $data[$field] = round((float) $input[$field], 2);
                } elseif ($field === 'category_id') {
                    $data[$field] = !empty($input[$field]) ? intval($input[$field]) : null;
                } else {
                    $data[$field] = trim($input[$field]);
                }
            }
        }

        $this->Expense_model->update($id, $data);
        $this->success(null, 'Depense mise a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expenses') || !$this->db->table_exists('expense_categories')) {
            $this->error('Module depenses non initialise', 503);
        }

        $expense = $this->Expense_model->get($id);
        if (!$expense || $expense->company_id != $this->company_id) {
            $this->error('Depense introuvable', 404);
        }

        $this->Expense_model->delete($id);
        $this->success(null, 'Depense supprimee');
    }

    public function stats()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expenses') || !$this->db->table_exists('expense_categories')) {
            $this->success(['by_category' => [], 'monthly' => []]);
        }

        $date_from = $this->input->get('date_from') ?: date('Y-01-01');
        $date_to = $this->input->get('date_to') ?: date('Y-m-d');

        $by_category = $this->Expense_model->get_stats($this->company_id, $date_from, $date_to);
        $monthly = $this->Expense_model->get_monthly_stats($this->company_id);

        $this->success(['by_category' => $by_category, 'monthly' => $monthly]);
    }
}
