<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Invoice_model extends MY_Model
{
    public $table = 'invoices';
    public $company_field = 'company_id';
    public $searchable = ['number'];
    public $sortable = ['id', 'number', 'issue_date', 'due_date', 'total', 'status', 'type', 'created_at'];

    public function __construct()
    {
        parent::__construct();
        $this->load->model('Invoice_item_model');
    }

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $this->db->select('i.*,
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

        $this->db->from($this->table . ' i');
        $this->db->join('clients c', 'c.id = i.client_id', 'left');
        $this->db->join('suppliers s', 's.id = i.supplier_id', 'left');
        $this->db->order_by($this->sortable_validate($order), $dir);
        $this->db->limit($limit, $offset);
        return $this->db->get()->result();
    }

    public function count_all($filters = [])
    {
        $this->db->from($this->table . ' i');
        $this->db->join('clients c', 'c.id = i.client_id', 'left');
        $this->db->join('suppliers s', 's.id = i.supplier_id', 'left');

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

        return $this->db->count_all_results();
    }

    public function get_with_items($id)
    {
        $invoice = $this->db
            ->select('i.*,
                c.firstname as client_firstname, c.lastname as client_lastname,
                c.company_name as client_company, c.email as client_email,
                c.phone as client_phone, c.address as client_address, c.tax_id as client_tax_id,
                s.name as supplier_name, s.email as supplier_email,
                s.phone as supplier_phone, s.tax_id as supplier_tax_id')
            ->from($this->table . ' i')
            ->join('clients c', 'c.id = i.client_id', 'left')
            ->join('suppliers s', 's.id = i.supplier_id', 'left')
            ->where('i.id', $id)
            ->get()
            ->row();

        if (!$invoice) return null;

        $invoice->items = $this->Invoice_item_model->get_by_invoice($id);
        return $invoice;
    }

    public function generate_number($company_id, $type = 'sale')
    {
        $prefix = ($type === 'purchase') ? 'FAC-' : 'FACT-';
        $prefix .= date('Y') . '-';
        $this->db->select_max('number');
        $this->db->like('number', $prefix, 'after');
        $this->db->where('company_id', $company_id);
        $this->db->where('type', $type);
        $last = $this->db->get($this->table)->row();

        if ($last && $last->number) {
            $num = intval(substr($last->number, strlen($prefix))) + 1;
        } else {
            $num = 1;
        }

        return $prefix . str_pad($num, 4, '0', STR_PAD_LEFT);
    }

    public function get_recent($company_id, $limit = 10)
    {
        return $this->db
            ->select('i.*, c.firstname, c.lastname, c.company_name, s.name as supplier_name')
            ->from($this->table . ' i')
            ->join('clients c', 'c.id = i.client_id', 'left')
            ->join('suppliers s', 's.id = i.supplier_id', 'left')
            ->where('i.company_id', $company_id)
            ->order_by('i.created_at', 'DESC')
            ->limit($limit)
            ->get()
            ->result();
    }
}
