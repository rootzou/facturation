<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Leave_model extends MY_Model
{
    public $table = 'leaves';
    public $company_field = 'company_id';
    public $sortable = ['id', 'start_date', 'end_date', 'status', 'type', 'created_at'];

    public function get_pending_by_manager($manager_id)
    {
        return $this->db
            ->select('l.*, e.firstname, e.lastname, e.position')
            ->from($this->table . ' l')
            ->join('employees e', 'e.id = l.employee_id')
            ->where('l.status', 'pending')
            ->where('e.id IN (SELECT id FROM employees WHERE department_id IN (SELECT department_id FROM employees WHERE user_id = ' . intval($manager_id) . '))')
            ->order_by('l.created_at', 'DESC')
            ->get()
            ->result();
    }
}
