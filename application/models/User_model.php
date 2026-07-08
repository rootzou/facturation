<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class User_model extends MY_Model
{
    public $table = 'users';
    public $company_field = 'company_id';
    public $searchable = ['firstname', 'lastname', 'email'];
    public $sortable = ['id', 'firstname', 'lastname', 'email', 'role', 'created_at'];

    public function create($data)
    {
        $data['uuid'] = uuid_v4();
        if (isset($data['password'])) {
            $data['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        }
        return parent::create($data);
    }

    public function update($id, $data)
    {
        if (isset($data['password']) && !empty($data['password'])) {
            $data['password'] = password_hash($data['password'], PASSWORD_BCRYPT);
        } else {
            unset($data['password']);
        }
        return parent::update($id, $data);
    }

    public function get_by_email($email, $company_id = null)
    {
        $this->db->where('email', $email);
        if ($company_id) $this->db->where('company_id', $company_id);
        return $this->db->get($this->table)->row();
    }

    public function authenticate($email, $password)
    {
        $user = $this->db
            ->select('u.*, c.name as company_name, c.slug as company_slug, c.active as company_active')
            ->from($this->table . ' u')
            ->join('companies c', 'c.id = u.company_id')
            ->where('u.email', $email)
            ->where('u.active', 1)
            ->get()
            ->row();

        if (!$user || !password_verify($password, $user->password)) {
            return false;
        }

        if (!$user->company_active) {
            return false;
        }

        return $user;
    }

    public function update_last_login($id)
    {
        return $this->update($id, ['last_login' => date('Y-m-d H:i:s')]);
    }
}
