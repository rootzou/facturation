<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Reports extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->library('Auth_lib');
    }

    public function revenue()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $year = (int) ($this->input->get('year') ?: date('Y'));
        $type = trim((string) ($this->input->get('type') ?: 'sale'));

        $this->db->select('MONTH(issue_date) as month, COUNT(*) as count, SUM(total) as total');
        $this->db->from('invoices');
        $this->db->where('company_id', $this->company_id);
        $this->db->where('YEAR(issue_date)', $year);
        $this->db->where('type', $type);
        $this->db->where('status !=', 'cancelled');
        $this->db->group_by('MONTH(issue_date)');
        $this->db->order_by('MONTH(issue_date)', 'ASC');
        $monthly = $this->db->get()->result();

        $this->db->select('MONTH(i.issue_date) as month, COALESCE(SUM(p.amount), 0) as paid');
        $this->db->from('payments p');
        $this->db->join('invoices i', 'i.id = p.invoice_id');
        $this->db->where('i.company_id', $this->company_id);
        $this->db->where('YEAR(i.issue_date)', $year);
        $this->db->where('i.type', $type);
        $this->db->where('i.status !=', 'cancelled');
        $this->db->group_by('MONTH(i.issue_date)');
        $paid_by_month = $this->db->get()->result();

        $paid_map = [];
        foreach ($paid_by_month as $p) {
            $paid_map[$p->month] = (float) $p->paid;
        }

        foreach ($monthly as $m) {
            $m->paid = $paid_map[$m->month] ?? 0;
        }

        $this->db->select('SUM(total) as total, COUNT(*) as count');
        $this->db->from('invoices');
        $this->db->where('company_id', $this->company_id);
        $this->db->where('YEAR(issue_date)', $year);
        $this->db->where('type', $type);
        $this->db->where('status !=', 'cancelled');
        $row = $this->db->get()->row();

        $this->db->select('COALESCE(SUM(p.amount), 0) as paid');
        $this->db->from('payments p');
        $this->db->join('invoices i', 'i.id = p.invoice_id');
        $this->db->where('i.company_id', $this->company_id);
        $this->db->where('YEAR(i.issue_date)', $year);
        $this->db->where('i.type', $type);
        $this->db->where('i.status !=', 'cancelled');
        $paid_row = $this->db->get()->row();

        $yearly = (object) [
            'total' => $row->total ?? 0,
            'paid' => $paid_row->paid ?? 0,
            'count' => $row->count ?? 0,
        ];

        $this->success([
            'year' => $year,
            'type' => $type,
            'monthly' => $monthly,
            'yearly' => $yearly,
        ]);
    }

    public function unpaid()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->db->select('i.*, 
            c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company,
            s.name as supplier_name,
            (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = i.id) as amount_paid');
        $this->db->from('invoices i');
        $this->db->join('clients c', 'c.id = i.client_id', 'left');
        $this->db->join('suppliers s', 's.id = i.supplier_id', 'left');
        $this->db->where('i.company_id', $this->company_id);
        $this->db->where_in('i.status', ['pending', 'overdue']);
        $this->db->order_by('i.due_date', 'ASC');
        $invoices = $this->db->get()->result();

        $total_unpaid = 0;
        foreach ($invoices as $inv) {
            $inv->remaining = (float) $inv->total - (float) $inv->amount_paid;
            $total_unpaid += $inv->remaining;
        }

        $this->success([
            'invoices' => $invoices,
            'count' => count($invoices),
            'total_unpaid' => round($total_unpaid, 2),
        ]);
    }

    public function top_clients()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $limit = max(1, (int) ($this->input->get('limit') ?: 10));
        $year = (int) ($this->input->get('year') ?: date('Y'));

        $this->db->select('c.id, c.firstname, c.lastname, c.company_name,
            COUNT(DISTINCT i.id) as invoice_count, COALESCE(SUM(i.total), 0) as total_revenue');
        $this->db->from('clients c');
        $this->db->join('invoices i', 'i.client_id = c.id', 'left');
        $this->db->where('c.company_id', $this->company_id);
        $this->db->where('i.company_id', $this->company_id);
        $this->db->where('i.type', 'sale');
        $this->db->where('i.status !=', 'cancelled');
        if ($year) {
            $this->db->where('YEAR(i.issue_date)', $year);
        }
        $this->db->group_by('c.id');
        $this->db->order_by('total_revenue', 'DESC');
        $this->db->limit($limit);
        $clients = $this->db->get()->result();

        $this->success(['clients' => $clients, 'year' => $year]);
    }

    public function expenses_summary()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $year = (int) ($this->input->get('year') ?: date('Y'));

        $this->db->select('MONTH(expense_date) as month, SUM(amount) as total, COUNT(*) as count');
        $this->db->from('expenses');
        $this->db->where('company_id', $this->company_id);
        $this->db->where('YEAR(expense_date)', $year);
        $this->db->group_by('MONTH(expense_date)');
        $this->db->order_by('MONTH(expense_date)', 'ASC');
        $monthly = $this->db->get()->result();

        $this->db->select('ec.name as category, SUM(e.amount) as total');
        $this->db->from('expenses e');
        $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');
        $this->db->where('e.company_id', $this->company_id);
        $this->db->where('YEAR(e.expense_date)', $year);
        $this->db->group_by('ec.name');
        $this->db->order_by('total', 'DESC');
        $by_category = $this->db->get()->result();

        $this->db->select('SUM(amount) as total');
        $this->db->from('expenses');
        $this->db->where('company_id', $this->company_id);
        $this->db->where('YEAR(expense_date)', $year);
        $yearly_total = $this->db->get()->row();

        $this->success([
            'year' => $year,
            'monthly' => $monthly,
            'by_category' => $by_category,
            'yearly_total' => $yearly_total ? (float) $yearly_total->total : 0,
        ]);
    }

    public function profit_loss()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $year = (int) ($this->input->get('year') ?: date('Y'));

        // Revenue
        $this->db->select('MONTH(issue_date) as month, SUM(total) as revenue');
        $this->db->from('invoices');
        $this->db->where('company_id', $this->company_id);
        $this->db->where('YEAR(issue_date)', $year);
        $this->db->where('type', 'sale');
        $this->db->where('status !=', 'cancelled');
        $this->db->group_by('MONTH(issue_date)');
        $this->db->order_by('MONTH(issue_date)', 'ASC');
        $revenue = $this->db->get()->result();

        // Expenses
        $this->db->select('MONTH(expense_date) as month, SUM(amount) as expenses');
        $this->db->from('expenses');
        $this->db->where('company_id', $this->company_id);
        $this->db->where('YEAR(expense_date)', $year);
        $this->db->group_by('MONTH(expense_date)');
        $this->db->order_by('MONTH(expense_date)', 'ASC');
        $expenses = $this->db->get()->result();

        $expense_map = [];
        foreach ($expenses as $e) {
            $expense_map[$e->month] = (float) $e->expenses;
        }

        $monthly = [];
        $total_revenue = 0;
        $total_expenses = 0;
        for ($m = 1; $m <= 12; $m++) {
            $rev = 0;
            foreach ($revenue as $r) {
                if ($r->month == $m) { $rev = (float) $r->revenue; break; }
            }
            $exp = $expense_map[$m] ?? 0;
            $monthly[] = [
                'month' => $m,
                'revenue' => $rev,
                'expenses' => $exp,
                'profit' => $rev - $exp,
            ];
            $total_revenue += $rev;
            $total_expenses += $exp;
        }

        $this->success([
            'year' => $year,
            'monthly' => $monthly,
            'total_revenue' => round($total_revenue, 2),
            'total_expenses' => round($total_expenses, 2),
            'total_profit' => round($total_revenue - $total_expenses, 2),
        ]);
    }

    public function export()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $report_type = trim((string) ($this->input->get('type') ?: 'revenue'));
        $year = (int) ($this->input->get('year') ?: date('Y'));

        switch ($report_type) {
            case 'unpaid':
                $this->db->select('i.number, i.issue_date, i.due_date, i.total, i.status,
                    c.firstname, c.lastname, c.company_name');
                $this->db->from('invoices i');
                $this->db->join('clients c', 'c.id = i.client_id', 'left');
                $this->db->where('i.company_id', $this->company_id);
                $this->db->where_in('i.status', ['pending', 'overdue']);
                $data = $this->db->get()->result();
                break;

            case 'expenses':
                $this->db->select('e.expense_date, e.description, e.amount, e.payment_method, e.reference,
                    ec.name as category_name');
                $this->db->from('expenses e');
                $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');
                $this->db->where('e.company_id', $this->company_id);
                $this->db->where('YEAR(e.expense_date)', $year);
                $data = $this->db->get()->result();
                break;

            default:
                $this->db->select('i.number, i.issue_date, i.total, i.status,
                    c.firstname, c.lastname, c.company_name');
                $this->db->from('invoices i');
                $this->db->join('clients c', 'c.id = i.client_id', 'left');
                $this->db->where('i.company_id', $this->company_id);
                $this->db->where('i.type', 'sale');
                $this->db->where('i.status !=', 'cancelled');
                $this->db->where('YEAR(i.issue_date)', $year);
                $data = $this->db->get()->result();
                break;
        }

        $this->success(['data' => $data, 'type' => $report_type, 'year' => $year]);
    }
}
