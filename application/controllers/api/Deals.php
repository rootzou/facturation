<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Deals extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Deal_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('stage')) $filters['stage'] = $this->input->get('stage');

        $this->success([
            'pipeline' => $this->Deal_model->get_pipeline($this->company_id),
            'deals' => $this->Deal_model->get_all($filters)
        ]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $deal = $this->Deal_model->get($id);
        if (!$deal || $deal->company_id != $this->company_id) {
            $this->error('Opportunité introuvable', 404);
        }
        $this->success($deal);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['title'])) $this->error('Titre requis');

        $data = [
            'company_id' => $this->company_id,
            'client_id' => $input['client_id'] ?? null,
            'contact_id' => $input['contact_id'] ?? null,
            'title' => $input['title'],
            'value' => $input['value'] ?? 0,
            'stage' => $input['stage'] ?? 'lead',
            'probability' => $input['probability'] ?? 0,
            'expected_close_date' => $input['expected_close_date'] ?? null,
            'assigned_to' => $input['assigned_to'] ?? null,
            'notes' => $input['notes'] ?? ''
        ];

        $id = $this->Deal_model->create($data);
        $this->success($this->Deal_model->get($id), 'Opportunité créée');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $deal = $this->Deal_model->get($id);
        if (!$deal || $deal->company_id != $this->company_id) {
            $this->error('Opportunité introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['title', 'value', 'stage', 'probability', 'expected_close_date', 'assigned_to', 'notes', 'lost_reason'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        $this->Deal_model->update($id, $data);
        $this->success(null, 'Opportunité mise é jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $deal = $this->Deal_model->get($id);
        if (!$deal || $deal->company_id != $this->company_id) {
            $this->error('Opportunité introuvable', 404);
        }

        $this->Deal_model->delete($id);
        $this->success(null, 'Opportunité supprimée');
    }
}
