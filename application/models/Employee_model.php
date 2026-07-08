<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Employee_model extends MY_Model
{
    public $table = 'employees';
    public $company_field = 'company_id';
    public $searchable = ['firstname', 'lastname', 'email', 'employee_code', 'position'];
    public $sortable = ['id', 'firstname', 'lastname', 'position', 'hire_date', 'salary', 'created_at'];

    public function get_with_department($id)
    {
        return $this->db
            ->select('e.*, d.name as department_name')
            ->from($this->table . ' e')
            ->join('departments d', 'd.id = e.department_id', 'left')
            ->where('e.id', $id)
            ->get()
            ->row();
    }

    public function get_by_department($department_id)
    {
        return $this->db->where('department_id', $department_id)->get($this->table)->result();
    }
}
