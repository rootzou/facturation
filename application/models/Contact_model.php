<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Contact_model extends MY_Model
{
    public $table = 'contacts';
    public $company_field = 'company_id';
    public $searchable = ['firstname', 'lastname', 'email', 'phone', 'position'];
    public $sortable = ['id', 'firstname', 'lastname', 'email', 'position', 'is_primary', 'created_at'];

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $this->db->select('co.*, c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company');

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    if (is_array($value)) {
                        $this->db->where_in($key, $value);
                    } else {
                        $this->db->where($key, $value);
                    }
                }
            }
        }

        $this->db->from($this->table . ' co');
        $this->db->join('clients c', 'c.id = co.client_id', 'left');
        $this->db->order_by($this->sortable_validate($order), $dir);
        $this->db->limit($limit, $offset);
        return $this->db->get()->result();
    }

    public function count_all($filters = [])
    {
        $this->db->from($this->table . ' co');
        $this->db->join('clients c', 'c.id = co.client_id', 'left');

        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        return $this->db->count_all_results();
    }

    public function get_by_client($client_id)
    {
        return $this->db
            ->where('client_id', $client_id)
            ->order_by('is_primary', 'DESC')
            ->order_by('firstname', 'ASC')
            ->get($this->table)
            ->result();
    }

    public function set_primary($id, $client_id)
    {
        $this->db->where('client_id', $client_id);
        $this->db->update($this->table, ['is_primary' => 0]);

        $this->db->where('id', $id);
        $this->db->update($this->table, ['is_primary' => 1]);
    }
}
