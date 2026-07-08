<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Clients extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Client_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('type')) $filters['type'] = $this->input->get('type');
        if ($this->input->get('search')) {
            $results = $this->Client_model->search($this->input->get('search'));
            $this->success(['data' => $results, 'total' => count($results)]);
            return;
        }

        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;
        $clients = $this->Client_model->get_all($filters, $limit, $offset);
        $total = $this->Client_model->count_all($filters);

        $this->success([
            'data' => $clients,
            'total' => $total,
            'limit' => (int)$limit,
            'offset' => (int)$offset
        ]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $client = $this->Client_model->get_with_stats($id);
        if (!$client || $client->company_id != $this->company_id) {
            $this->error('Client introuvable', 404);
        }

        $this->success($client);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['firstname']) && empty($input['company_name'])) {
            $this->error('Nom ou raison sociale requis');
        }

        $data = [
            'company_id' => $this->company_id,
            'type' => $input['type'] ?? 'individual',
            'firstname' => $input['firstname'] ?? '',
            'lastname' => $input['lastname'] ?? '',
            'company_name' => $input['company_name'] ?? '',
            'email' => $input['email'] ?? '',
            'phone' => $input['phone'] ?? '',
            'mobile' => $input['mobile'] ?? '',
            'address' => $input['address'] ?? '',
            'city' => $input['city'] ?? '',
            'postal_code' => $input['postal_code'] ?? '',
            'country' => $input['country'] ?? 'Tunisie',
            'tax_id' => $input['tax_id'] ?? '',
            'notes' => $input['notes'] ?? ''
        ];

        $id = $this->Client_model->create($data);
        $client = $this->Client_model->get($id);
        $this->success($client, 'Client créé');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $client = $this->Client_model->get($id);
        if (!$client || $client->company_id != $this->company_id) {
            $this->error('Client introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['type', 'firstname', 'lastname', 'company_name', 'email', 'phone', 'mobile', 'address', 'city', 'postal_code', 'country', 'tax_id', 'notes'];

        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        if (empty($data)) $this->error('Aucune donnée');
        $this->Client_model->update($id, $data);
        $this->success(null, 'Client mis é jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $client = $this->Client_model->get($id);
        if (!$client || $client->company_id != $this->company_id) {
            $this->error('Client introuvable', 404);
        }

        $this->Client_model->delete($id);
        $this->success(null, 'Client supprimé');
    }
}
