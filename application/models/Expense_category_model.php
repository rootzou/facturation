<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Expense_category_model extends MY_Model
{
    public $table = 'expense_categories';
    public $company_field = 'company_id';
    public $searchable = ['name', 'description'];
    public $sortable = ['id', 'name', 'created_at'];

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        $this->db->order_by($this->sortable_validate($order), $dir);
        return $this->db->get($this->table, $limit, $offset)->result();
    }

    public function count_all($filters = [])
    {
        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }
        return $this->db->count_all_results($this->table);
    }
}
