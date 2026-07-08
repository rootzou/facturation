<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Employees extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Employee_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('department_id')) $filters['department_id'] = $this->input->get('department_id');
        if ($this->input->get('active') !== null) $filters['active'] = $this->input->get('active');

        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;
        $employees = $this->Employee_model->get_all($filters, $limit, $offset);
        $total = $this->Employee_model->count_all($filters);

        $this->success(['data' => $employees, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $employee = $this->Employee_model->get_with_department($id);
        if (!$employee || $employee->company_id != $this->company_id) {
            $this->error('Employé introuvable', 404);
        }
        $this->success($employee);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['firstname']) || empty($input['lastname'])) {
            $this->error('Prénom et nom requis');
        }

        $data = [
            'company_id' => $this->company_id,
            'user_id' => $input['user_id'] ?? null,
            'department_id' => $input['department_id'] ?? null,
            'employee_code' => $input['employee_code'] ?? '',
            'firstname' => $input['firstname'],
            'lastname' => $input['lastname'],
            'email' => $input['email'] ?? '',
            'phone' => $input['phone'] ?? '',
            'position' => $input['position'] ?? '',
            'hire_date' => $input['hire_date'] ?? date('Y-m-d'),
            'salary' => $input['salary'] ?? 0,
            'salary_type' => $input['salary_type'] ?? 'monthly',
            'contract_type' => $input['contract_type'] ?? 'cdi',
            'address' => $input['address'] ?? '',
            'emergency_contact' => $input['emergency_contact'] ?? '',
            'emergency_phone' => $input['emergency_phone'] ?? ''
        ];

        $id = $this->Employee_model->create($data);
        $this->success($this->Employee_model->get($id), 'Employé créé');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $employee = $this->Employee_model->get($id);
        if (!$employee || $employee->company_id != $this->company_id) {
            $this->error('Employé introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['department_id', 'position', 'email', 'phone', 'salary', 'salary_type', 'contract_type', 'address', 'emergency_contact', 'emergency_phone', 'active'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        $this->Employee_model->update($id, $data);
        $this->success(null, 'Employé mis é jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $employee = $this->Employee_model->get($id);
        if (!$employee || $employee->company_id != $this->company_id) {
            $this->error('Employé introuvable', 404);
        }

        $this->Employee_model->delete($id);
        $this->success(null, 'Employé supprimé');
    }
}
