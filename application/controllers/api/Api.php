<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Api extends MY_Controller
{
    public function index()
    {
        $this->success([
            'app' => 'SaaS Facturation Pro',
            'version' => '1.0.0',
            'modules' => ['facturation', 'crm', 'rh', 'agenda'],
            'endpoints' => [
                'auth' => '/api/auth/*',
                'plans' => '/api/plans',
                'companies' => '/api/companies',
                'invoices' => '/api/invoices',
                'clients' => '/api/clients',
                'products' => '/api/products',
                'deals' => '/api/deals',
                'agenda' => '/api/agenda',
                'employees' => '/api/employees',
                'departments' => '/api/departments',
                'attendance' => '/api/attendance',
                'leaves' => '/api/leaves',
                'payroll' => '/api/payroll'
            ]
        ]);
    }

    public function health()
    {
        $this->success(['status' => 'ok', 'timestamp' => date('Y-m-d H:i:s')]);
    }
}
