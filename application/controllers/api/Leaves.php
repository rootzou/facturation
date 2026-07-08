<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Leaves extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Leave_model');
        $this->load->model('Employee_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('status')) $filters['status'] = $this->input->get('status');
        if ($this->input->get('employee_id')) $filters['employee_id'] = $this->input->get('employee_id');
        if ($this->input->get('type')) $filters['type'] = $this->input->get('type');

        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;

        $leaves = $this->Leave_model->get_all($filters, $limit, $offset);
        $total = $this->Leave_model->count_all($filters);

        $this->success(['data' => $leaves, 'total' => $total]);
    }

    public function pending()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        if ($this->user_role === 'admin') {
            $filters = ['company_id' => $this->company_id, 'status' => 'pending'];
            $leaves = $this->Leave_model->get_all($filters);
        } else {
            $leaves = $this->Leave_model->get_pending_by_manager($this->user_id);
        }

        $this->success(['data' => $leaves]);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['employee_id']) || empty($input['start_date']) || empty($input['end_date'])) {
            $this->error('Employé, date début et date fin requis');
        }

        $employee = $this->Employee_model->get($input['employee_id']);
        if (!$employee || $employee->company_id != $this->company_id) {
            $this->error('Employé introuvable', 404);
        }

        $data = [
            'company_id' => $this->company_id,
            'employee_id' => $input['employee_id'],
            'type' => $input['type'] ?? 'annual',
            'start_date' => $input['start_date'],
            'end_date' => $input['end_date'],
            'reason' => $input['reason'] ?? '',
            'status' => 'pending'
        ];

        $id = $this->Leave_model->create($data);
        $this->success($this->Leave_model->get($id), 'Demande de congé créée');
    }

    public function approve($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $leave = $this->Leave_model->get($id);
        if (!$leave || $leave->company_id != $this->company_id) {
            $this->error('Demande introuvable', 404);
        }

        $this->Leave_model->update($id, ['status' => 'approved', 'approved_by' => $this->user_id]);
        $this->success(null, 'Congé approuvé');
    }

    public function reject($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $leave = $this->Leave_model->get($id);
        if (!$leave || $leave->company_id != $this->company_id) {
            $this->error('Demande introuvable', 404);
        }

        $this->Leave_model->update($id, ['status' => 'rejected', 'approved_by' => $this->user_id]);
        $this->success(null, 'Congé refusé');
    }
}
