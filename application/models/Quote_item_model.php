<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Quote_item_model extends CI_Model
{
    public $table = 'quote_items';

    public function __construct()
    {
        parent::__construct();
    }

    public function get_by_quote($quote_id)
    {
        return $this->db
            ->select('qi.*, p.name as product_name, p.reference as product_reference')
            ->from($this->table . ' qi')
            ->join('products p', 'p.id = qi.product_id', 'left')
            ->where('qi.quote_id', $quote_id)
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

    public function delete_by_quote($quote_id)
    {
        return $this->db->where('quote_id', $quote_id)->delete($this->table);
    }
}
