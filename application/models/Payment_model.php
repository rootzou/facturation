<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Payment_model extends MY_Model
{
    public $table = 'payments';
    public $company_field = 'company_id';
    public $searchable = ['reference', 'notes'];
    public $sortable = ['id', 'amount', 'payment_date', 'payment_method', 'created_at'];

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $this->db->select('p.*, i.number as invoice_number, i.total as invoice_total, i.status as invoice_status,
            c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company,
            s.name as supplier_name');

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    if (is_array($value)) {
                        $this->db->where_in($key, $value);
                    } else {
                        $this->db->where($key, $value);
                    }
                }
            }
        }

        $this->db->from($this->table . ' p');
        $this->db->join('invoices i', 'i.id = p.invoice_id', 'left');
        $this->db->join('clients c', 'c.id = i.client_id', 'left');
        $this->db->join('suppliers s', 's.id = i.supplier_id', 'left');
        $this->db->order_by($this->sortable_validate($order), $dir);
        $this->db->limit($limit, $offset);
        return $this->db->get()->result();
    }

    public function count_all($filters = [])
    {
        $this->db->from($this->table . ' p');
        $this->db->join('invoices i', 'i.id = p.invoice_id', 'left');

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        return $this->db->count_all_results();
    }

    public function get_by_invoice($invoice_id)
    {
        return $this->db
            ->select('p.*, u.firstname as created_by_firstname, u.lastname as created_by_lastname')
            ->from($this->table . ' p')
            ->join('users u', 'u.id = p.created_by', 'left')
            ->where('p.invoice_id', $invoice_id)
            ->order_by('p.payment_date', 'DESC')
            ->get()
            ->result();
    }

    public function get_total_paid($invoice_id)
    {
        $result = $this->db
            ->select_sum('amount')
            ->from($this->table)
            ->where('invoice_id', $invoice_id)
            ->get()
            ->row();
        return $result ? (float) $result->amount : 0;
    }

    public function get_invoice_payments_summary($invoice_id)
    {
        $invoice = $this->db->where('id', $invoice_id)->get('invoices')->row();
        if (!$invoice) return null;

        $total_paid = $this->get_total_paid($invoice_id);
        $invoice_total = (float) $invoice->total;
        $remaining = max(0, $invoice_total - $total_paid);

        return [
            'invoice_id' => $invoice_id,
            'invoice_total' => $invoice_total,
            'total_paid' => $total_paid,
            'remaining' => $remaining,
            'is_fully_paid' => $total_paid >= $invoice_total,
            'is_partially_paid' => $total_paid > 0 && $total_paid < $invoice_total,
            'payment_count' => $this->db->where('invoice_id', $invoice_id)->count_all_results($this->table),
        ];
    }

    public function get_monthly_stats($company_id, $year = null)
    {
        $year = $year ?: date('Y');
        return $this->db
            ->select('MONTH(payment_date) as month, SUM(amount) as total, COUNT(*) as count')
            ->from($this->table)
            ->where('company_id', $company_id)
            ->where('YEAR(payment_date)', $year)
            ->group_by('MONTH(payment_date)')
            ->get()
            ->result();
    }
}
