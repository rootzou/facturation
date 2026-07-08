<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Dashboard extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Company_model');
        $this->load->model('Invoice_model');
        $this->load->model('Client_model');
        $this->load->model('Employee_model');
        $this->load->model('Deal_model');
        $this->load->model('Subscription_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $stats = $this->Company_model->get_stats($this->company_id);
        $recent_invoices = $this->Invoice_model->get_recent($this->company_id);
        $subscription = $this->Subscription_model->get_active_by_company($this->company_id);

        // Monthly revenue chart data (last 6 months)
        $revenue_data = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = date('Y-m', strtotime("-{$i} months"));
            $start = $month . '-01';
            $end = date('Y-m-t', strtotime($start));

            $result = $this->db
                ->select('COALESCE(SUM(total),0) as revenue')
                ->from('invoices')
                ->where('company_id', $this->company_id)
                ->where('status', 'paid')
                ->where('paid_date >=', $start)
                ->where('paid_date <=', $end)
                ->get()
                ->row();

            $revenue_data[] = [
                'month' => $month,
                'revenue' => $result ? floatval($result->revenue) : 0
            ];
        }

        // Invoice status distribution
        $status_counts = $this->db
            ->select('status, COUNT(*) as count')
            ->from('invoices')
            ->where('company_id', $this->company_id)
            ->group_by('status')
            ->get()
            ->result();

        $modules = $subscription ? json_decode($subscription->plan_modules, true) : [];
        if (!is_array($modules)) $modules = [];
        if ($subscription && $subscription->plan_code === 'free' && !in_array('agenda', $modules, true)) {
            $modules[] = 'agenda';
        }

        $this->success([
            'stats' => $stats,
            'recent_invoices' => $recent_invoices,
            'subscription' => $subscription,
            'revenue_chart' => $revenue_data,
            'invoice_statuses' => $status_counts,
            'modules' => $modules
        ]);
    }
}
