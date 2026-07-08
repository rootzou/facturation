<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Suppliers extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Supplier_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $search = trim((string) $this->input->get('search'));
        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;

        $filters = ['company_id' => $this->company_id];

        if ($search !== '') {
            $this->db->from('suppliers');
            $this->db->where('company_id', $this->company_id);
            $this->db->group_start();
            $this->db->like('name', $search);
            $this->db->or_like('email', $search);
            $this->db->or_like('phone', $search);
            $this->db->or_like('mobile', $search);
            $this->db->or_like('city', $search);
            $this->db->or_like('tax_id', $search);
            $this->db->or_like('registration_number', $search);
            $this->db->group_end();

            $total = $this->db->count_all_results('', false);
            $suppliers = $this->db->get('', $limit, $offset)->result();
        } else {
            $suppliers = $this->Supplier_model->get_all($filters, $limit, $offset);
            $total = $this->Supplier_model->count_all($filters);
        }

        $this->success([
            'data' => $suppliers,
            'total' => $total,
            'limit' => (int) $limit,
            'offset' => (int) $offset
        ]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $supplier = $this->Supplier_model->get($id);
        if (!$supplier || $supplier->company_id != $this->company_id) {
            $this->error('Fournisseur introuvable', 404);
        }

        $this->success($supplier);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();
        if (empty($input['name'])) $this->error('Nom du fournisseur requis');

        $data = [
            'company_id' => $this->company_id,
            'name' => $input['name'],
            'email' => $input['email'] ?? '',
            'phone' => $input['phone'] ?? '',
            'mobile' => $input['mobile'] ?? '',
            'address' => $input['address'] ?? '',
            'city' => $input['city'] ?? '',
            'postal_code' => $input['postal_code'] ?? '',
            'country' => $input['country'] ?? 'Tunisie',
            'tax_id' => $input['tax_id'] ?? '',
            'registration_number' => $input['registration_number'] ?? '',
            'notes' => $input['notes'] ?? ''
        ];

        $id = $this->Supplier_model->create($data);
        $supplier = $this->Supplier_model->get($id);
        $this->success($supplier, 'Fournisseur cree');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $supplier = $this->Supplier_model->get($id);
        if (!$supplier || $supplier->company_id != $this->company_id) {
            $this->error('Fournisseur introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['name', 'email', 'phone', 'mobile', 'address', 'city', 'postal_code', 'country', 'tax_id', 'registration_number', 'notes'];

        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        if (empty($data)) $this->error('Aucune donnee');
        $this->Supplier_model->update($id, $data);
        $this->success(null, 'Fournisseur mis a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $supplier = $this->Supplier_model->get($id);
        if (!$supplier || $supplier->company_id != $this->company_id) {
            $this->error('Fournisseur introuvable', 404);
        }

        $this->Supplier_model->delete($id);
        $this->success(null, 'Fournisseur supprime');
    }
}
