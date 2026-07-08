<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Department_model extends MY_Model
{
    public $table = 'departments';
    public $company_field = 'company_id';
    public $searchable = ['name', 'description'];
    public $sortable = ['id', 'name', 'created_at'];

    public function get_with_employees($company_id, $limit = 50, $offset = 0)
    {
        $departments = $this->get_all(['company_id' => $company_id], $limit, $offset);
        foreach ($departments as &$dept) {
            $this->db->where('department_id', $dept->id);
            $this->db->where('active', 1);
            $dept->employee_count = $this->db->count_all_results('employees');
        }
        return $departments;
    }
}
