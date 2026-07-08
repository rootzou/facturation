<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class ExpenseCategories extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Expense_category_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('expense_categories')) {
            $this->success(['data' => [], 'total' => 0]);
        }

        $search = trim((string) $this->input->get('search'));
        $limit = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));

        $this->db->where('company_id', $this->company_id);

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('name', $search);
            $this->db->or_like('description', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('expense_categories');
        $categories = $this->Expense_category_model->get_all(['company_id' => $this->company_id], $limit, $offset);

        $this->success(['data' => $categories, 'total' => $total]);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();
        if (empty($input['name'])) $this->error('Nom requis');

        $data = [
            'company_id' => $this->company_id,
            'name' => trim($input['name']),
            'description' => trim($input['description'] ?? ''),
        ];

        $id = $this->Expense_category_model->create($data);
        $this->success($this->Expense_category_model->get($id), 'Categorie creee');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $cat = $this->Expense_category_model->get($id);
        if (!$cat || $cat->company_id != $this->company_id) {
            $this->error('Categorie introuvable', 404);
        }

        $input = $this->get_input();
        $data = [];
        if (isset($input['name'])) $data['name'] = trim($input['name']);
        if (isset($input['description'])) $data['description'] = trim($input['description']);

        $this->Expense_category_model->update($id, $data);
        $this->success(null, 'Categorie mise a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $cat = $this->Expense_category_model->get($id);
        if (!$cat || $cat->company_id != $this->company_id) {
            $this->error('Categorie introuvable', 404);
        }

        $this->Expense_category_model->delete($id);
        $this->success(null, 'Categorie supprimee');
    }
}
