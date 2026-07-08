<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Expense_model extends MY_Model
{
    public $table = 'expenses';
    public $company_field = 'company_id';
    public $searchable = ['description', 'reference'];
    public $sortable = ['id', 'amount', 'expense_date', 'payment_method', 'created_at'];

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $this->db->select('e.*, ec.name as category_name, u.firstname as created_by_firstname, u.lastname as created_by_lastname');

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

        $this->db->from($this->table . ' e');
        $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');
        $this->db->join('users u', 'u.id = e.created_by', 'left');
        $this->db->order_by($this->sortable_validate($order), $dir);
        $this->db->limit($limit, $offset);
        return $this->db->get()->result();
    }

    public function count_all($filters = [])
    {
        $this->db->from($this->table . ' e');
        $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        return $this->db->count_all_results();
    }

    public function get_stats($company_id, $date_from = null, $date_to = null)
    {
        $this->db->select('ec.name as category, SUM(e.amount) as total, COUNT(*) as count');
        $this->db->from($this->table . ' e');
        $this->db->join('expense_categories ec', 'ec.id = e.category_id', 'left');
        $this->db->where('e.company_id', $company_id);

        if ($date_from) $this->db->where('e.expense_date >=', $date_from);
        if ($date_to) $this->db->where('e.expense_date <=', $date_to);

        $this->db->group_by('ec.name');
        $this->db->order_by('total', 'DESC');
        return $this->db->get()->result();
    }

    public function get_monthly_stats($company_id, $year = null)
    {
        $year = $year ?: date('Y');
        return $this->db
            ->select('MONTH(expense_date) as month, SUM(amount) as total, COUNT(*) as count')
            ->from($this->table)
            ->where('company_id', $company_id)
            ->where('YEAR(expense_date)', $year)
            ->group_by('MONTH(expense_date)')
            ->get()
            ->result();
    }
}
