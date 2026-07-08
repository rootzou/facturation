<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Contacts extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Contact_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $search = trim((string) $this->input->get('search'));
        $client_id = $this->input->get('client_id');
        $is_primary = $this->input->get('is_primary');
        $limit = max(1, (int) ($this->input->get('limit') ?: 20));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $order = trim((string) ($this->input->get('sort') ?: 'id'));
        $dir = strtoupper(trim((string) ($this->input->get('dir') ?: 'DESC')));

        $sortable = ['id', 'firstname', 'lastname', 'email', 'position', 'is_primary', 'created_at'];
        if (!in_array($order, $sortable, true)) $order = 'id';
        if (!in_array($dir, ['ASC', 'DESC'], true)) $dir = 'DESC';

        $this->db->select('co.*, c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company');
        $this->db->from('contacts co');
        $this->db->join('clients c', 'c.id = co.client_id', 'left');
        $this->db->where('co.company_id', $this->company_id);

        if ($client_id !== null && $client_id !== '') {
            $this->db->where('co.client_id', $client_id);
        }

        if ($is_primary !== null && $is_primary !== '') {
            $this->db->where('co.is_primary', $is_primary);
        }

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('co.firstname', $search);
            $this->db->or_like('co.lastname', $search);
            $this->db->or_like('co.email', $search);
            $this->db->or_like('co.position', $search);
            $this->db->or_like('c.firstname', $search);
            $this->db->or_like('c.lastname', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('', false);
        $this->db->order_by($order, $dir);
        $contacts = $this->db->get('', $limit, $offset)->result();

        $this->success(['data' => $contacts, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $contact = $this->Contact_model->get($id);
        if (!$contact || $contact->company_id != $this->company_id) {
            $this->error('Contact introuvable', 404);
        }

        $this->db->select('co.*, c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company');
        $this->db->join('clients c', 'c.id = co.client_id', 'left');
        $contact = $this->db->where('co.id', $id)->get('contacts co')->row();

        $this->success($contact);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();

        if (empty($input['firstname'])) $this->error('Prenom requis');
        if (empty($input['lastname'])) $this->error('Nom requis');

        $data = [
            'company_id' => $this->company_id,
            'client_id' => !empty($input['client_id']) ? intval($input['client_id']) : null,
            'firstname' => trim($input['firstname']),
            'lastname' => trim($input['lastname']),
            'email' => trim($input['email'] ?? ''),
            'phone' => trim($input['phone'] ?? ''),
            'position' => trim($input['position'] ?? ''),
            'is_primary' => !empty($input['is_primary']) ? 1 : 0,
            'notes' => trim($input['notes'] ?? ''),
        ];

        if ($data['is_primary'] && $data['client_id']) {
            $this->Contact_model->set_primary(0, $data['client_id']);
        }

        $id = $this->Contact_model->create($data);
        $this->success($this->Contact_model->get($id), 'Contact cree');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $contact = $this->Contact_model->get($id);
        if (!$contact || $contact->company_id != $this->company_id) {
            $this->error('Contact introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['client_id', 'firstname', 'lastname', 'email', 'phone', 'position', 'is_primary', 'notes'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) {
                if ($field === 'is_primary') {
                    $data[$field] = $input[$field] ? 1 : 0;
                } elseif ($field === 'client_id' || $field === 'firstname' || $field === 'lastname') {
                    $data[$field] = trim($input[$field]);
                } else {
                    $data[$field] = trim($input[$field]);
                }
            }
        }

        if (!empty($data['is_primary']) && !empty($data['client_id'])) {
            $this->Contact_model->set_primary($id, $data['client_id']);
        } elseif (!empty($data['is_primary']) && $contact->client_id) {
            $this->Contact_model->set_primary($id, $contact->client_id);
        }

        $this->Contact_model->update($id, $data);
        $this->success(null, 'Contact mis a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $contact = $this->Contact_model->get($id);
        if (!$contact || $contact->company_id != $this->company_id) {
            $this->error('Contact introuvable', 404);
        }

        $this->Contact_model->delete($id);
        $this->success(null, 'Contact supprime');
    }

    public function by_client($client_id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->db->where('company_id', $this->company_id);
        $this->db->where('client_id', $client_id);
        $contacts = $this->Contact_model->get_by_client($client_id);

        $this->success($contacts);
    }
}
