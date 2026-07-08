<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Quote_model extends MY_Model
{
    public $table = 'quotes';
    public $company_field = 'company_id';
    public $searchable = ['quote_number'];
    public $sortable = ['id', 'quote_number', 'issue_date', 'valid_until', 'total', 'status', 'created_at'];

    public function __construct()
    {
        parent::__construct();
        $this->load->model('Quote_item_model');
    }

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $this->db->select('q.*, c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company');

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

        $this->db->from($this->table . ' q');
        $this->db->join('clients c', 'c.id = q.client_id', 'left');
        $this->db->order_by($this->sortable_validate($order), $dir);
        $this->db->limit($limit, $offset);
        return $this->db->get()->result();
    }

    public function count_all($filters = [])
    {
        $this->db->from($this->table . ' q');
        $this->db->join('clients c', 'c.id = q.client_id', 'left');

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        return $this->db->count_all_results();
    }

    public function get_with_items($id)
    {
        $quote = $this->db
            ->select('q.*, c.firstname as client_firstname, c.lastname as client_lastname,
                c.company_name as client_company, c.email as client_email,
                c.phone as client_phone, c.address as client_address, c.tax_id as client_tax_id')
            ->from($this->table . ' q')
            ->join('clients c', 'c.id = q.client_id', 'left')
            ->where('q.id', $id)
            ->get()
            ->row();

        if (!$quote) return null;

        $quote->items = $this->Quote_item_model->get_by_quote($id);
        return $quote;
    }

    public function generate_number($company_id)
    {
        $prefix = 'DEV-' . date('Y') . '-';
        $this->db->select_max('quote_number');
        $this->db->like('quote_number', $prefix, 'after');
        $this->db->where('company_id', $company_id);
        $last = $this->db->get($this->table)->row();

        if ($last && $last->quote_number) {
            $num = intval(substr($last->quote_number, strlen($prefix))) + 1;
        } else {
            $num = 1;
        }

        return $prefix . str_pad($num, 4, '0', STR_PAD_LEFT);
    }
}
