<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Departments extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Department_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;

        $departments = $this->Department_model->get_with_employees($this->company_id, $limit, $offset);
        $total = $this->Department_model->count_all(['company_id' => $this->company_id]);

        $this->success([
            'data' => $departments,
            'total' => $total,
            'limit' => (int) $limit,
            'offset' => (int) $offset
        ]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $department = $this->Department_model->get($id);
        if (!$department || $department->company_id != $this->company_id) {
            $this->error('Departement introuvable', 404);
        }
        $this->success($department);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();
        if (empty($input['name'])) $this->error('Nom du departement requis');

        $data = [
            'company_id' => $this->company_id,
            'name' => $input['name'],
            'description' => $input['description'] ?? '',
            'manager_id' => $input['manager_id'] ?? null
        ];

        $id = $this->Department_model->create($data);
        $this->success($this->Department_model->get($id), 'Departement cree');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $department = $this->Department_model->get($id);
        if (!$department || $department->company_id != $this->company_id) {
            $this->error('Departement introuvable', 404);
        }

        $input = $this->get_input();
        $data = [];
        if (isset($input['name'])) $data['name'] = $input['name'];
        if (isset($input['description'])) $data['description'] = $input['description'];
        if (isset($input['manager_id'])) $data['manager_id'] = $input['manager_id'];

        $this->Department_model->update($id, $data);
        $this->success(null, 'Departement mis a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $department = $this->Department_model->get($id);
        if (!$department || $department->company_id != $this->company_id) {
            $this->error('Departement introuvable', 404);
        }

        $this->Department_model->delete($id);
        $this->success(null, 'Departement supprime');
    }
}
