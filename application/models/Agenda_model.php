<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Agenda_model extends MY_Model
{
    public $table = 'agenda_items';
    public $company_field = 'company_id';
    public $searchable = ['title', 'description', 'location'];
    public $sortable = ['id', 'title', 'type', 'start_at', 'end_at', 'status', 'created_at'];

    public function get_notifications($company_id, $minutes_ahead = 30)
    {
        if (!$this->db->table_exists($this->table)) {
            return [];
        }

        $now = date('Y-m-d H:i:s');
        $future = date('Y-m-d H:i:s', strtotime("+{$minutes_ahead} minutes"));

        $sql = "
            SELECT a.*
            FROM {$this->table} a
            WHERE a.company_id = ?
              AND a.status = 'scheduled'
              AND DATE_SUB(a.start_at, INTERVAL a.reminder_minutes MINUTE) <= ?
              AND a.start_at <= ?
            ORDER BY a.start_at ASC
        ";

        return $this->db->query($sql, [$company_id, $now, $future])->result();
    }
}
