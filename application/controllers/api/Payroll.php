<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Payroll extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Payroll_model');
        $this->load->model('Employee_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('status')) $filters['status'] = $this->input->get('status');
        if ($this->input->get('employee_id')) $filters['employee_id'] = $this->input->get('employee_id');

        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;
        $payroll = $this->Payroll_model->get_all($filters, $limit, $offset);
        $total = $this->Payroll_model->count_all($filters);

        $this->success(['data' => $payroll, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $entry = $this->Payroll_model->get($id);
        if (!$entry || $entry->company_id != $this->company_id) {
            $this->error('Fiche de paie introuvable', 404);
        }
        $this->success($entry);
    }

    public function calculate()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['period_start']) || empty($input['period_end'])) {
            $this->error('Période requise');
        }

        $employees = $this->Employee_model->get_all(['company_id' => $this->company_id, 'active' => 1]);

        $entries = [];
        foreach ($employees as $employee) {
            $social_sec = $employee->salary * 0.09; // 9% CNSS
            $tax = $employee->salary * 0.15; // 15% taxe approximative
            $net = $employee->salary - $social_sec - $tax;

            $data = [
                'company_id' => $this->company_id,
                'employee_id' => $employee->id,
                'period_start' => $input['period_start'],
                'period_end' => $input['period_end'],
                'base_salary' => $employee->salary,
                'bonuses' => 0,
                'deductions' => 0,
                'overtime' => 0,
                'tax' => $tax,
                'social_security' => $social_sec,
                'net_salary' => $net,
                'status' => 'calculated'
            ];

            // Check if entry already exists for period
            $existing = $this->db
                ->where('company_id', $this->company_id)
                ->where('employee_id', $employee->id)
                ->where('period_start', $input['period_start'])
                ->where('period_end', $input['period_end'])
                ->get('payroll')
                ->row();

            if ($existing) {
                $this->Payroll_model->update($existing->id, $data);
            } else {
                $this->Payroll_model->create($data);
            }

            $entries[] = $data;
        }

        $this->success($entries, 'Paie calculée');
    }

    public function mark_paid($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $entry = $this->Payroll_model->get($id);
        if (!$entry || $entry->company_id != $this->company_id) {
            $this->error('Fiche de paie introuvable', 404);
        }

        $this->Payroll_model->update($id, [
            'status' => 'paid',
            'payment_date' => date('Y-m-d')
        ]);

        $this->success(null, 'Paie marquée comme payée');
    }
}
