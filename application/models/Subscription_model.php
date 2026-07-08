<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Subscription_model extends MY_Model
{
    public $table = 'subscriptions';
    public $company_field = 'company_id';
    public $sortable = ['id', 'status', 'starts_at', 'ends_at'];

    public function __construct()
    {
        parent::__construct();
    }

    public function get_active_by_company($company_id)
    {
        return $this->db
            ->select('s.*, p.name as plan_name, p.code as plan_code, p.modules as plan_modules, p.max_users, p.max_clients, p.max_employees, p.max_invoices')
            ->from($this->table . ' s')
            ->join('plans p', 'p.id = s.plan_id')
            ->where('s.company_id', $company_id)
            ->where_in('s.status', ['active', 'trialing'])
            ->order_by('s.id', 'DESC')
            ->limit(1)
            ->get()
            ->row();
    }

    public function cancel($id)
    {
        return $this->update($id, [
            'status' => 'canceled',
            'canceled_at' => date('Y-m-d H:i:s')
        ]);
    }

    public function change_plan($subscription_id, $new_plan_id)
    {
        return $this->update($subscription_id, ['plan_id' => $new_plan_id]);
    }
}
