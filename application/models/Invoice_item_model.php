<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Invoice_item_model extends MY_Model
{
    public $table = 'invoice_items';
    public $sortable = ['id', 'description', 'quantity', 'unit_price', 'total'];

    public function delete_by_invoice($invoice_id)
    {
        return $this->db->where('invoice_id', $invoice_id)->delete($this->table);
    }

    public function get_by_invoice($invoice_id)
    {
        return $this->db
            ->select('ii.*, p.name as product_name, p.reference as product_reference')
            ->from($this->table . ' ii')
            ->join('products p', 'p.id = ii.product_id', 'left')
            ->where('ii.invoice_id', $invoice_id)
            ->get()
            ->result();
    }
}
