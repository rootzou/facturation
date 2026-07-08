<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Company_model extends MY_Model
{
    public $table = 'companies';
    public $searchable = ['name', 'email', 'phone', 'tax_id'];
    public $sortable = ['id', 'name', 'created_at', 'email'];

    public function __construct()
    {
        parent::__construct();
        $this->load->model('Subscription_model');
    }

    public function create($data)
    {
        $data['uuid'] = uuid_v4();
        return parent::create($data);
    }

    public function get_by_uuid($uuid)
    {
        return $this->db->where('uuid', $uuid)->get($this->table)->row();
    }

    public function get_by_slug($slug)
    {
        return $this->db->where('slug', $slug)->get($this->table)->row();
    }

    public function get_modules($company_id)
    {
        $this->db->select('cm.*, p.modules as plan_modules');
        $this->db->from('company_modules cm');
        $this->db->join('subscriptions s', 's.company_id = cm.company_id');
        $this->db->join('plans p', 'p.id = s.plan_id');
        $this->db->where('cm.company_id', $company_id);
        $this->db->where('s.status', 'active');
        return $this->db->get()->result();
    }

    public function get_stats($company_id)
    {
        $stats = new stdClass();

        $this->db->where('company_id', $company_id);
        $stats->clients_count = $this->db->count_all_results('clients');

        $this->db->where('company_id', $company_id);
        $stats->invoices_count = $this->db->count_all_results('invoices');

        $this->db->select('COALESCE(SUM(total),0) as total_revenue');
        $this->db->where('company_id', $company_id);
        $this->db->where('status', 'paid');
        $revenue = $this->db->get('invoices')->row();
        $stats->total_revenue = $revenue ? $revenue->total_revenue : 0;

        $this->db->where('company_id', $company_id);
        $stats->employees_count = $this->db->count_all_results('employees');

        $this->db->where('company_id', $company_id);
        $this->db->where('status', 'pending');
        $stats->pending_invoices = $this->db->count_all_results('invoices');

        $this->db->where('company_id', $company_id);
        $this->db->where('stage !=', 'won');
        $this->db->where('stage !=', 'lost');
        $stats->active_deals = $this->db->count_all_results('deals');

        return $stats;
    }
}
