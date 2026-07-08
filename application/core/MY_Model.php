<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class MY_Model extends CI_Model
{
    protected $table = '';
    protected $primary_key = 'id';
    protected $company_field = 'company_id';
    protected $soft_delete = false;
    protected $searchable = [];
    protected $sortable = ['id', 'created_at'];

    public function __construct()
    {
        parent::__construct();
        $this->db->query("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");
    }

    public function get_all($filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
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

        if ($this->soft_delete) {
            $this->db->where('deleted_at', null);
        }

        $this->db->order_by($this->sortable_validate($order), $dir);
        return $this->db->get($this->table, $limit, $offset)->result();
    }

    public function count_all($filters = [])
    {
        if (!empty($filters)) {
            foreach ($filters as $key => $value) {
                if ($value !== null && $value !== '') {
                    $this->db->where($key, $value);
                }
            }
        }

        if ($this->soft_delete) {
            $this->db->where('deleted_at', null);
        }

        return $this->db->count_all_results($this->table);
    }

    public function get($id)
    {
        return $this->db->where($this->primary_key, $id)->get($this->table)->row();
    }

    public function create($data)
    {
        $this->db->insert($this->table, $data);
        return $this->db->insert_id();
    }

    public function update($id, $data)
    {
        return $this->db->where($this->primary_key, $id)->update($this->table, $data);
    }

    public function delete($id)
    {
        if ($this->soft_delete) {
            return $this->update($id, ['deleted_at' => date('Y-m-d H:i:s')]);
        }
        return $this->db->where($this->primary_key, $id)->delete($this->table);
    }

    public function search($query, $limit = 50, $offset = 0)
    {
        if (empty($this->searchable)) return [];

        $this->db->group_start();
        foreach ($this->searchable as $field) {
            $this->db->or_like($field, $query);
        }
        $this->db->group_end();

        if ($this->soft_delete) {
            $this->db->where('deleted_at', null);
        }

        return $this->db->get($this->table, $limit, $offset)->result();
    }

    public function exists($field, $value, $exclude_id = null)
    {
        $this->db->where($field, $value);
        if ($exclude_id) {
            $this->db->where($this->primary_key . ' !=', $exclude_id);
        }
        return $this->db->get($this->table)->num_rows() > 0;
    }

    public function get_by_company($company_id, $filters = [], $limit = 50, $offset = 0, $order = 'id', $dir = 'DESC')
    {
        $filters[$this->company_field] = $company_id;
        return $this->get_all($filters, $limit, $offset, $order, $dir);
    }

    public function count_by_company($company_id, $filters = [])
    {
        $filters[$this->company_field] = $company_id;
        return $this->count_all($filters);
    }

    protected function sortable_validate($field)
    {
        return in_array($field, $this->sortable) ? $field : 'id';
    }
}
