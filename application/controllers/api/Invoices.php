<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Invoices extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Invoice_model');
        $this->load->model('Invoice_item_model');
        $this->load->model('Client_model');
        $this->load->model('Supplier_model');
        $this->load->model('Product_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $filters = ['i.company_id' => $this->company_id];
        if ($this->input->get('status')) $filters['i.status'] = $this->input->get('status');
        if ($this->input->get('type')) $filters['i.type'] = $this->input->get('type');
        if ($this->input->get('client_id')) $filters['i.client_id'] = $this->input->get('client_id');
        if ($this->input->get('supplier_id')) $filters['i.supplier_id'] = $this->input->get('supplier_id');

        $limit = $this->input->get('limit') ?: 50;
        $offset = $this->input->get('offset') ?: 0;
        $order = $this->input->get('order') ?: 'created_at';
        $dir = $this->input->get('dir') ?: 'DESC';

        $invoices = $this->Invoice_model->get_all($filters, $limit, $offset, $order, $dir);
        $total = $this->Invoice_model->count_all($filters);

        $this->success([
            'data' => $invoices,
            'total' => $total,
            'limit' => (int)$limit,
            'offset' => (int)$offset
        ]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $invoice = $this->Invoice_model->get_with_items($id);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        $this->success($invoice);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        $type = $input['type'] ?? 'sale';

        if ($type === 'purchase') {
            if (empty($input['supplier_id'])) $this->error('Fournisseur requis');
            if (empty($input['items'])) $this->error('Articles requis');
            $supplier = $this->Supplier_model->get($input['supplier_id']);
            if (!$supplier || $supplier->company_id != $this->company_id) {
                $this->error('Fournisseur introuvable', 404);
            }
        } else {
            if (empty($input['client_id'])) $this->error('Client requis');
            if (empty($input['items'])) $this->error('Articles requis');
            $client = $this->Client_model->get($input['client_id']);
            if (!$client || $client->company_id != $this->company_id) {
                $this->error('Client introuvable', 404);
            }
        }

        $invoice_number = $this->Invoice_model->generate_number($this->company_id, $type);
        $issue_date = $input['issue_date'] ?? date('Y-m-d');
        $due_date = $input['due_date'] ?? date('Y-m-d', strtotime('+30 days'));
        $currency = $input['currency'] ?? 'TND';
        $notes = $input['notes'] ?? '';
        $terms = $input['terms'] ?? '';

        $subtotal = 0;
        $tax_total = 0;
        $discount_total = 0;
        $items = [];

        foreach ($input['items'] as $item) {
            $qty = max(0.01, floatval($item['quantity'] ?? 1));
            $unit_price = max(0, floatval($item['unit_price'] ?? 0));
            $tax_rate = max(0, floatval($item['tax_rate'] ?? 19));
            $discount_pct = max(0, min(100, floatval($item['discount_percent'] ?? 0)));
            $description = trim($item['description'] ?? '');
            if ($description === '') $this->error('Description requise pour chaque article');

            $item_subtotal = $qty * $unit_price;
            $item_discount = $item_subtotal * ($discount_pct / 100);
            $item_tax = ($item_subtotal - $item_discount) * ($tax_rate / 100);
            $item_total = $item_subtotal - $item_discount + $item_tax;

            $subtotal += $item_subtotal;
            $discount_total += $item_discount;
            $tax_total += $item_tax;

            $product_id = !empty($item['product_id']) ? intval($item['product_id']) : null;

            $items[] = [
                'product_id' => $product_id,
                'description' => $description,
                'quantity' => $qty,
                'unit_price' => $unit_price,
                'tax_rate' => $tax_rate,
                'discount_percent' => $discount_pct,
                'subtotal' => round($item_subtotal - $item_discount, 2),
                'total' => round($item_total, 2)
            ];
        }

        $total = round($subtotal - $discount_total + $tax_total, 2);

        $client_id = ($type === 'sale') ? intval($input['client_id']) : null;
        $supplier_id = ($type === 'purchase') ? intval($input['supplier_id']) : null;

        $invoice_data = [
            'company_id' => $this->company_id,
            'type' => $type,
            'client_id' => $client_id,
            'supplier_id' => $supplier_id,
            'number' => $invoice_number,
            'status' => 'draft',
            'issue_date' => $issue_date,
            'due_date' => $due_date,
            'subtotal' => $subtotal,
            'tax_total' => $tax_total,
            'discount_total' => $discount_total,
            'total' => $total,
            'currency' => $currency,
            'notes' => $notes,
            'terms' => $terms,
            'created_by' => $this->user_id
        ];

        $invoice_id = $this->Invoice_model->create($invoice_data);

        foreach ($items as &$item) {
            $item['invoice_id'] = $invoice_id;
            $this->Invoice_item_model->create($item);
        }

        $invoice = $this->Invoice_model->get_with_items($invoice_id);
        $this->success($invoice, 'Facture créée');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $invoice = $this->Invoice_model->get($id);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        if (in_array($invoice->status, ['paid', 'cancelled', 'refunded'])) {
            $this->error('Impossible de modifier une facture ' . ($invoice->status === 'paid' ? 'payee' : $invoice->status));
        }

        $input = $this->get_input();
        $allowed = ['client_id', 'supplier_id', 'issue_date', 'due_date', 'notes', 'terms', 'currency'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) $data[$field] = $input[$field];
        }

        if (isset($input['client_id'])) {
            $data['client_id'] = !empty($input['client_id']) ? intval($input['client_id']) : null;
        }
        if (isset($input['supplier_id'])) {
            $data['supplier_id'] = !empty($input['supplier_id']) ? intval($input['supplier_id']) : null;
        }

        if (!empty($input['items']) && is_array($input['items'])) {
            $subtotal = 0; $tax_total = 0; $discount_total = 0;
            foreach ($input['items'] as $item) {
                $qty = max(0.01, floatval($item['quantity'] ?? 1));
                $unit_price = max(0, floatval($item['unit_price'] ?? 0));
                $tax_rate = max(0, floatval($item['tax_rate'] ?? 19));
                $discount_pct = max(0, min(100, floatval($item['discount_percent'] ?? 0)));
                $item_subtotal = $qty * $unit_price;
                $item_discount = $item_subtotal * ($discount_pct / 100);
                $item_tax = ($item_subtotal - $item_discount) * ($tax_rate / 100);
                $subtotal += $item_subtotal;
                $discount_total += $item_discount;
                $tax_total += $item_tax;
            }
            $data['subtotal'] = round($subtotal, 2);
            $data['tax_total'] = round($tax_total, 2);
            $data['discount_total'] = round($discount_total, 2);
            $data['total'] = round($subtotal - $discount_total + $tax_total, 2);

            $this->Invoice_item_model->delete_by_invoice($id);
            foreach ($input['items'] as $item) {
                $qty = max(0.01, floatval($item['quantity'] ?? 1));
                $unit_price = max(0, floatval($item['unit_price'] ?? 0));
                $tax_rate = max(0, floatval($item['tax_rate'] ?? 19));
                $discount_pct = max(0, min(100, floatval($item['discount_percent'] ?? 0)));
                $item_subtotal = $qty * $unit_price;
                $item_discount = $item_subtotal * ($discount_pct / 100);
                $item_tax = ($item_subtotal - $item_discount) * ($tax_rate / 100);
                $item_total = $item_subtotal - $item_discount + $item_tax;

                $product_id = !empty($item['product_id']) ? intval($item['product_id']) : null;

                $this->Invoice_item_model->create([
                    'invoice_id' => $id,
                    'product_id' => $product_id,
                    'description' => trim($item['description'] ?? ''),
                    'quantity' => $qty,
                    'unit_price' => $unit_price,
                    'tax_rate' => $tax_rate,
                    'discount_percent' => $discount_pct,
                    'subtotal' => round($item_subtotal - $item_discount, 2),
                    'total' => round($item_total, 2)
                ]);
            }
        }

        if (!empty($data)) $this->Invoice_model->update($id, $data);
        $this->success(null, 'Facture mise a jour');
    }

    public function update_status($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $input = $this->get_input();
        $new_status = $input['status'] ?? '';
        $valid_statuses = ['draft', 'pending', 'paid', 'overdue', 'cancelled', 'refunded'];

        if (!in_array($new_status, $valid_statuses)) {
            $this->error('Statut invalide');
        }

        $invoice = $this->Invoice_model->get($id);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        $current = $invoice->status;
        $transitions = [
            'draft'     => ['pending', 'cancelled'],
            'pending'   => ['paid', 'overdue', 'cancelled'],
            'overdue'   => ['paid', 'cancelled'],
            'paid'      => ['refunded'],
            'cancelled' => ['draft'],
            'refunded'  => [],
        ];

        if (!in_array($new_status, $transitions[$current] ?? [])) {
            $this->error('Transition de statut non autorisee: ' . $current . ' -> ' . $new_status);
        }

        $update_data = ['status' => $new_status];
        if ($new_status === 'paid') {
            $update_data['paid_date'] = date('Y-m-d');
        }

        $this->Invoice_model->update($id, $update_data);
        $this->success(null, 'Statut mis a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifié', 401);

        $invoice = $this->Invoice_model->get($id);
        if (!$invoice || $invoice->company_id != $this->company_id) {
            $this->error('Facture introuvable', 404);
        }

        $this->Invoice_model->delete($id);
        $this->success(null, 'Facture supprimée');
    }
}
