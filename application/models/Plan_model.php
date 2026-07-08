<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Plan_model extends MY_Model
{
    public $table = 'plans';
    public $searchable = ['name', 'code', 'description'];
    public $sortable = ['id', 'name', 'price_monthly', 'created_at'];

    public function get_active()
    {
        return $this->db->where('active', 1)->order_by('price_monthly', 'ASC')->get($this->table)->result();
    }

    public function get_by_code($code)
    {
        return $this->db->where('code', $code)->get($this->table)->row();
    }
}
