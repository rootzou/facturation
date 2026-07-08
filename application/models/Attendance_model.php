<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Attendance_model extends MY_Model
{
    public $table = 'attendance';
    public $company_field = 'company_id';
    public $sortable = ['id', 'date', 'check_in', 'check_out', 'status', 'created_at'];

    public function get_today($company_id)
    {
        $today = date('Y-m-d');
        return $this->db
            ->select('a.*, e.firstname, e.lastname, e.position')
            ->from($this->table . ' a')
            ->join('employees e', 'e.id = a.employee_id')
            ->where('a.company_id', $company_id)
            ->where('a.date', $today)
            ->order_by('a.check_in', 'ASC')
            ->get()
            ->result();
    }

    public function get_month_summary($company_id, $month, $year)
    {
        $start = "{$year}-{$month}-01";
        $end = date('Y-m-t', strtotime($start));

        return $this->db
            ->select('e.id, e.firstname, e.lastname, e.position, d.name as department')
            ->select('COUNT(CASE WHEN a.status = "present" THEN 1 END) as present_days')
            ->select('COUNT(CASE WHEN a.status = "absent" THEN 1 END) as absent_days')
            ->select('COUNT(CASE WHEN a.status = "late" THEN 1 END) as late_days')
            ->select('COUNT(CASE WHEN a.status = "leave" THEN 1 END) as leave_days')
            ->from('employees e')
            ->join('attendance a', 'a.employee_id = e.id AND a.date >= "' . $start . '" AND a.date <= "' . $end . '"', 'left')
            ->join('departments d', 'd.id = e.department_id', 'left')
            ->where('e.company_id', $company_id)
            ->group_by('e.id')
            ->get()
            ->result();
    }
}
