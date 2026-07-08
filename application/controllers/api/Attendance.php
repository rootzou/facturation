<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Attendance extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Attendance_model');
        $this->load->model('Employee_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('date')) $filters['date'] = $this->input->get('date');
        if ($this->input->get('employee_id')) $filters['employee_id'] = $this->input->get('employee_id');
        if ($this->input->get('status')) $filters['status'] = $this->input->get('status');

        $limit = $this->input->get('limit') ?: 100;
        $offset = $this->input->get('offset') ?: 0;
        $attendance = $this->Attendance_model->get_all($filters, $limit, $offset);

        $this->success(['data' => $attendance]);
    }

    public function today()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $attendance = $this->Attendance_model->get_today($this->company_id);
        $this->success($attendance);
    }

    public function check_in()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['employee_id'])) $this->error('Employé requis');

        $employee = $this->Employee_model->get($input['employee_id']);
        if (!$employee || $employee->company_id != $this->company_id) {
            $this->error('Employé introuvable', 404);
        }

        $today = date('Y-m-d');
        $existing = $this->db->where('employee_id', $input['employee_id'])->where('date', $today)->get('attendance')->row();

        if ($existing) {
            $this->error('Pointage déjà effectué aujourd\'hui');
        }

        $status = $input['status'] ?? 'present';
        $check_in_time = date('H:i:s');

        // Determine if late based on configured time (e.g., 08:30)
        $threshold = '08:30:00';
        if ($check_in_time > $threshold) {
            $status = 'late';
        }

        $this->Attendance_model->create([
            'company_id' => $this->company_id,
            'employee_id' => $input['employee_id'],
            'date' => $today,
            'check_in' => $check_in_time,
            'status' => $status,
            'notes' => $input['notes'] ?? ''
        ]);

        $this->success(null, 'Pointage enregistré');
    }

    public function check_out()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['employee_id'])) $this->error('Employé requis');

        $today = date('Y-m-d');
        $attendance = $this->db
            ->where('employee_id', $input['employee_id'])
            ->where('date', $today)
            ->get('attendance')
            ->row();

        if (!$attendance) {
            $this->error('Aucun pointage trouvé pour aujourd\'hui');
        }

        if ($attendance->check_out) {
            $this->error('Déjà pointé sortie');
        }

        $this->Attendance_model->update($attendance->id, ['check_out' => date('H:i:s')]);
        $this->success(null, 'Sortie enregistrée');
    }

    public function summary()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $month = $this->input->get('month') ?: date('m');
        $year = $this->input->get('year') ?: date('Y');

        $summary = $this->Attendance_model->get_month_summary($this->company_id, $month, $year);
        $this->success($summary);
    }
}
