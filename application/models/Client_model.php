<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Client_model extends MY_Model
{
    public $table = 'clients';
    public $company_field = 'company_id';
    public $searchable = ['firstname', 'lastname', 'company_name', 'email', 'phone'];
    public $sortable = ['id', 'firstname', 'lastname', 'company_name', 'created_at'];

    public function create($data)
    {
        $data['uuid'] = uuid_v4();
        return parent::create($data);
    }

    public function get_with_stats($id)
    {
        $client = $this->get($id);
        if (!$client) return null;

        $this->db->select('COUNT(*) as total_invoices, COALESCE(SUM(total),0) as total_revenue, COALESCE(SUM(CASE WHEN status = "paid" THEN total ELSE 0 END),0) as paid_amount');
        $this->db->where('client_id', $id);
        $this->db->where('status !=', 'cancelled');
        $stats = $this->db->get('invoices')->row();

        $client->stats = $stats;
        return $client;
    }
}
