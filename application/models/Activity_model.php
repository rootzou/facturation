<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Activity_model extends MY_Model
{
    public $table = 'activities';
    public $company_field = 'company_id';
    public $sortable = ['id', 'subject', 'type', 'due_date', 'created_at'];

    public function get_upcoming($company_id, $limit = 20)
    {
        return $this->db
            ->select('a.*, c.firstname, c.lastname, c.company_name')
            ->from($this->table . ' a')
            ->join('clients c', 'c.id = a.client_id', 'left')
            ->where('a.company_id', $company_id)
            ->where('a.completed', 0)
            ->order_by('a.due_date', 'ASC')
            ->limit($limit)
            ->get()
            ->result();
    }
}
