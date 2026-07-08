<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Stock extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Stock_movement_model');
        $this->load->model('Stock_alert_model');
        $this->load->model('Product_model');
        $this->load->library('Auth_lib');
    }

    public function movements()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $product_id = $this->input->get('product_id');
        $movement_type = trim((string) $this->input->get('movement_type'));
        $date_from = $this->input->get('date_from');
        $date_to = $this->input->get('date_to');
        $limit = max(1, (int) ($this->input->get('limit') ?: 20));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $order = trim((string) ($this->input->get('sort') ?: 'id'));
        $dir = strtoupper(trim((string) ($this->input->get('dir') ?: 'DESC')));

        $sortable = ['id', 'quantity', 'movement_type', 'created_at'];
        if (!in_array($order, $sortable, true)) $order = 'id';
        if (!in_array($dir, ['ASC', 'DESC'], true)) $dir = 'DESC';

        $filters = [];
        if ($product_id !== null && $product_id !== '') {
            $filters['sm.product_id'] = $product_id;
        }
        if ($movement_type !== '') {
            $filters['sm.movement_type'] = $movement_type;
        }

        $this->db->select('sm.*, p.name as product_name, p.reference as product_reference, p.stock_quantity,
            u.firstname as created_by_firstname, u.lastname as created_by_lastname');
        $this->db->from('stock_movements sm');
        $this->db->join('products p', 'p.id = sm.product_id', 'left');
        $this->db->join('users u', 'u.id = sm.created_by', 'left');
        $this->db->where('sm.company_id', $this->company_id);

        if ($product_id !== null && $product_id !== '') {
            $this->db->where('sm.product_id', $product_id);
        }
        if ($movement_type !== '') {
            $this->db->where('sm.movement_type', $movement_type);
        }
        if ($date_from) {
            $this->db->where('sm.created_at >=', $date_from);
        }
        if ($date_to) {
            $this->db->where('sm.created_at <=', $date_to . ' 23:59:59');
        }

        $total = $this->db->count_all_results('', false);
        $this->db->order_by($order, $dir);
        $movements = $this->db->get('', $limit, $offset)->result();

        $this->success(['data' => $movements, 'total' => $total]);
    }

    public function create_movement()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();

        if (empty($input['product_id'])) $this->error('Produit requis');
        if (empty($input['movement_type']) || !in_array($input['movement_type'], ['in', 'out', 'adjustment'])) {
            $this->error('Type de mouvement invalide');
        }
        if (empty($input['quantity']) || (float) $input['quantity'] <= 0) {
            $this->error('Quantite invalide');
        }

        $product = $this->Product_model->get($input['product_id']);
        if (!$product || $product->company_id != $this->company_id) {
            $this->error('Produit introuvable', 404);
        }

        $qty = (float) $input['quantity'];
        $type = $input['movement_type'];
        $current_stock = (float) ($product->stock_quantity ?? 0);

        if ($type === 'out' && $qty > $current_stock) {
            $this->error('Stock insuffisant (disponible: ' . number_format($current_stock, 2) . ')');
        }

        $data = [
            'company_id' => $this->company_id,
            'product_id' => intval($input['product_id']),
            'movement_type' => $type,
            'quantity' => $qty,
            'reference_type' => trim($input['reference_type'] ?? ''),
            'reference_id' => !empty($input['reference_id']) ? intval($input['reference_id']) : null,
            'notes' => trim($input['notes'] ?? ''),
            'created_by' => $this->user_id,
        ];

        $movement_id = $this->Stock_movement_model->create($data);

        if ($type === 'in') {
            $new_stock = $current_stock + $qty;
        } elseif ($type === 'out') {
            $new_stock = $current_stock - $qty;
        } else {
            $new_stock = $qty;
        }

        $this->Product_model->update($product->id, ['stock_quantity' => round($new_stock, 2)]);

        $this->check_stock_alert($product->id, $new_stock);

        $this->success(['id' => $movement_id, 'new_stock' => round($new_stock, 2)], 'Mouvement enregistre');
    }

    public function alerts()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $active_only = $this->input->get('active_only');
        $limit = max(1, (int) ($this->input->get('limit') ?: 50));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));

        if ($active_only === '1') {
            $alerts = $this->Stock_alert_model->get_active_alerts($this->company_id);
        } else {
            $this->db->where('company_id', $this->company_id);
            $total = $this->db->count_all_results('stock_alerts');
            $alerts = $this->Stock_alert_model->get_all($this->company_id, $limit, $offset);
        }

        $this->success(['data' => $alerts, 'total' => count($alerts)]);
    }

    public function create_alert()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();
        if (empty($input['product_id'])) $this->error('Produit requis');

        $product = $this->Product_model->get($input['product_id']);
        if (!$product || $product->company_id != $this->company_id) {
            $this->error('Produit introuvable', 404);
        }

        $existing = $this->Stock_alert_model->get_by_product($this->company_id, $input['product_id']);
        if ($existing) {
            $this->Stock_alert_model->update($existing->id, [
                'threshold' => max(1, intval($input['threshold'] ?? 5)),
                'is_active' => 1,
            ]);
            $this->success(null, 'Alerte mise a jour');
            return;
        }

        $data = [
            'company_id' => $this->company_id,
            'product_id' => intval($input['product_id']),
            'threshold' => max(1, intval($input['threshold'] ?? 5)),
            'is_active' => 1,
        ];

        $this->Stock_alert_model->create($data);
        $this->success(null, 'Alerte creee');
    }

    public function update_alert($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->db->where('company_id', $this->company_id);
        $alert = $this->db->get('stock_alerts', 1)->row();
        if (!$alert || $alert->id != $id) {
            $this->error('Alerte introuvable', 404);
        }

        $input = $this->get_input();
        $data = [];
        if (isset($input['threshold'])) $data['threshold'] = max(1, intval($input['threshold']));
        if (isset($input['is_active'])) $data['is_active'] = $input['is_active'] ? 1 : 0;

        $this->Stock_alert_model->update($id, $data);
        $this->success(null, 'Alerte mise a jour');
    }

    public function delete_alert($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->db->where('company_id', $this->company_id);
        $alert = $this->db->get('stock_alerts', 1)->row();
        if (!$alert || $alert->id != $id) {
            $this->error('Alerte introuvable', 404);
        }

        $this->Stock_alert_model->delete($id);
        $this->success(null, 'Alerte supprimee');
    }

    public function dashboard()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->db->where('company_id', $this->company_id);
        $this->db->where('type', 'product');
        $products = $this->db->get('products')->result();

        $total_products = count($products);
        $out_of_stock = 0;
        $low_stock = 0;
        $in_stock = 0;

        foreach ($products as $p) {
            $qty = (float) ($p->stock_quantity ?? 0);
            if ($qty <= 0) $out_of_stock++;
            elseif ($qty <= 10) $low_stock++;
            else $in_stock++;
        }

        $active_alerts = $this->Stock_alert_model->get_active_alerts($this->company_id);

        $this->success([
            'total_products' => $total_products,
            'in_stock' => $in_stock,
            'low_stock' => $low_stock,
            'out_of_stock' => $out_of_stock,
            'active_alerts' => count($active_alerts),
            'alerts' => $active_alerts,
        ]);
    }

    private function check_stock_alert($product_id, $new_stock)
    {
        $alert = $this->Stock_alert_model->get_by_product($this->company_id, $product_id);
        if ($alert && $alert->is_active && $new_stock <= $alert->threshold) {
            // Alert triggered - could send notification here
        }
    }
}
