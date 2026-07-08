<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Deal_model extends MY_Model
{
    public $table = 'deals';
    public $company_field = 'company_id';
    public $searchable = ['title', 'notes'];
    public $sortable = ['id', 'title', 'value', 'stage', 'expected_close_date', 'created_at'];

    public function get_pipeline($company_id)
    {
        $stages = ['lead', 'qualified', 'proposal', 'negotiation', 'won', 'lost'];
        $pipeline = [];

        foreach ($stages as $stage) {
            $deals = $this->db
                ->select('d.*, c.firstname, c.lastname, c.company_name')
                ->from($this->table . ' d')
                ->join('clients c', 'c.id = d.client_id', 'left')
                ->where('d.company_id', $company_id)
                ->where('d.stage', $stage)
                ->order_by('d.created_at', 'DESC')
                ->get()
                ->result();

            $total = 0;
            foreach ($deals as $d) $total += $d->value;

            $pipeline[] = [
                'stage' => $stage,
                'deals' => $deals,
                'total' => $total,
                'count' => count($deals)
            ];
        }

        return $pipeline;
    }
}
