<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Stock_movement_model extends CI_Model
{
    public $table = 'stock_movements';

    public function __construct()
    {
        parent::__construct();
    }

    public function get_all($company_id, $filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $this->db->select('sm.*, p.name as product_name, p.reference as product_reference, p.stock_quantity,
            u.firstname as created_by_firstname, u.lastname as created_by_lastname');
        $this->db->from($this->table . ' sm');
        $this->db->join('products p', 'p.id = sm.product_id', 'left');
        $this->db->join('users u', 'u.id = sm.created_by', 'left');
        $this->db->where('sm.company_id', $company_id);

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        $this->db->order_by($order, $dir);
        return $this->db->get('', $limit, $offset)->result();
    }

    public function count_all($company_id, $filters = [])
    {
        $this->db->from($this->table . ' sm');
        $this->db->join('products p', 'p.id = sm.product_id', 'left');
        $this->db->where('sm.company_id', $company_id);

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        return $this->db->count_all_results();
    }

    public function create($data)
    {
        $this->db->insert($this->table, $data);
        return $this->db->insert_id();
    }

    public function get_by_product($company_id, $product_id, $limit = 50)
    {
        return $this->db
            ->select('sm.*, u.firstname as created_by_firstname, u.lastname as created_by_lastname')
            ->from($this->table . ' sm')
            ->join('users u', 'u.id = sm.created_by', 'left')
            ->where('sm.company_id', $company_id)
            ->where('sm.product_id', $product_id)
            ->order_by('sm.created_at', 'DESC')
            ->limit($limit)
            ->get()
            ->result();
    }
}
