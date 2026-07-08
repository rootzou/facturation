<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Products extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Product_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $search = trim((string) $this->input->get('search'));
        $category_id = $this->input->get('category_id');
        $type = trim((string) $this->input->get('type'));
        $stock_status = trim((string) $this->input->get('stock_status'));
        $min_price = $this->input->get('min_price');
        $max_price = $this->input->get('max_price');
        $limit = max(1, (int) ($this->input->get('limit') ?: 20));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $order = trim((string) ($this->input->get('sort') ?: 'id'));
        $dir = strtoupper(trim((string) ($this->input->get('dir') ?: 'DESC')));

        $sortable = ['id', 'name', 'unit_price', 'reference', 'stock_quantity', 'created_at'];
        if (!in_array($order, $sortable, true)) $order = 'id';
        if (!in_array($dir, ['ASC', 'DESC'], true)) $dir = 'DESC';

        $this->db->from('products');
        $this->db->where('company_id', $this->company_id);

        if ($category_id !== null && $category_id !== '') {
            $this->db->where('category_id', $category_id);
        }

        if ($type !== '') {
            $this->db->where('type', $type);
        }

        if ($stock_status === 'in_stock') {
            $this->db->where('stock_quantity >', 10);
        } elseif ($stock_status === 'low_stock') {
            $this->db->where('stock_quantity >', 0);
            $this->db->where('stock_quantity <=', 10);
        } elseif ($stock_status === 'out_of_stock') {
            $this->db->group_start();
            $this->db->where('stock_quantity <=', 0);
            $this->db->or_where('stock_quantity IS NULL', null, false);
            $this->db->group_end();
        }

        if ($min_price !== null && $min_price !== '') {
            $this->db->where('unit_price >=', (float) $min_price);
        }

        if ($max_price !== null && $max_price !== '') {
            $this->db->where('unit_price <=', (float) $max_price);
        }

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('name', $search);
            $this->db->or_like('reference', $search);
            $this->db->or_like('description', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('', false);
        $this->db->order_by($order, $dir);
        $products = $this->db->get('', $limit, $offset)->result();

        $this->success(['data' => $products, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $product = $this->Product_model->get($id);
        if (!$product || $product->company_id != $this->company_id) {
            $this->error('Produit introuvable', 404);
        }
        $this->success($product);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        if (empty($input['name'])) $this->error('Nom du produit requis');

        $data = [
            'company_id' => $this->company_id,
            'category_id' => $input['category_id'] ?? null,
            'name' => $input['name'],
            'description' => $input['description'] ?? '',
            'unit_price' => $input['unit_price'] ?? 0,
            'unit' => $input['unit'] ?? 'piece',
            'tax_rate' => $input['tax_rate'] ?? 19.00,
            'reference' => $input['reference'] ?? '',
            'stock_quantity' => $input['stock_quantity'] ?? null,
            'type' => $input['type'] ?? 'product'
        ];

        $id = $this->Product_model->create($data);
        $this->success($this->Product_model->get($id), 'Produit créé');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $product = $this->Product_model->get($id);
        if (!$product || $product->company_id != $this->company_id) {
            $this->error('Produit introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['category_id', 'name', 'description', 'unit_price', 'unit', 'tax_rate', 'reference', 'stock_quantity', 'type', 'active'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        $this->Product_model->update($id, $data);
        $this->success(null, 'Produit mis é jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $product = $this->Product_model->get($id);
        if (!$product || $product->company_id != $this->company_id) {
            $this->error('Produit introuvable', 404);
        }

        $this->Product_model->delete($id);
        $this->success(null, 'Produit supprimé');
    }
}
