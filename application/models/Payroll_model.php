<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Payroll_model extends MY_Model
{
    public $table = 'payroll';
    public $company_field = 'company_id';
    public $sortable = ['id', 'period_start', 'period_end', 'net_salary', 'status', 'created_at'];

    public function get_by_period($company_id, $start, $end)
    {
        return $this->db
            ->select('p.*, e.firstname, e.lastname, e.position, d.name as department')
            ->from($this->table . ' p')
            ->join('employees e', 'e.id = p.employee_id')
            ->join('departments d', 'd.id = e.department_id', 'left')
            ->where('p.company_id', $company_id)
            ->where('p.period_start', $start)
            ->where('p.period_end', $end)
            ->get()
            ->result();
    }
}
