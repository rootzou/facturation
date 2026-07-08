<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Stock_alert_model extends CI_Model
{
    public $table = 'stock_alerts';

    public function __construct()
    {
        parent::__construct();
    }

    public function get_all($company_id, $limit = 50, $offset = 0)
    {
        return $this->db
            ->select('sa.*, p.name as product_name, p.reference as product_reference, p.stock_quantity')
            ->from($this->table . ' sa')
            ->join('products p', 'p.id = sa.product_id', 'left')
            ->where('sa.company_id', $company_id)
            ->where('sa.is_active', 1)
            ->order_by('sa.created_at', 'DESC')
            ->limit($limit, $offset)
            ->get()
            ->result();
    }

    public function get_active_alerts($company_id)
    {
        return $this->db
            ->select('sa.*, p.name as product_name, p.reference as product_reference, p.stock_quantity')
            ->from($this->table . ' sa')
            ->join('products p', 'p.id = sa.product_id', 'left')
            ->where('sa.company_id', $company_id)
            ->where('sa.is_active', 1)
            ->where('p.stock_quantity <= sa.threshold', NULL, FALSE)
            ->order_by('p.stock_quantity', 'ASC')
            ->get()
            ->result();
    }

    public function create($data)
    {
        $this->db->insert($this->table, $data);
        return $this->db->insert_id();
    }

    public function update($id, $data)
    {
        return $this->db->where('id', $id)->update($this->table, $data);
    }

    public function delete($id)
    {
        return $this->db->where('id', $id)->delete($this->table);
    }

    public function get_by_product($company_id, $product_id)
    {
        return $this->db
            ->where('company_id', $company_id)
            ->where('product_id', $product_id)
            ->get($this->table)
            ->row();
    }
}
