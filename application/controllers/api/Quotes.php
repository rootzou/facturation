<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Quotes extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Quote_model');
        $this->load->model('Quote_item_model');
        $this->load->model('Invoice_model');
        $this->load->model('Invoice_item_model');
        $this->load->library('Auth_lib');
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $search = trim((string) $this->input->get('search'));
        $status = trim((string) $this->input->get('status'));
        $limit = max(1, (int) ($this->input->get('limit') ?: 20));
        $offset = max(0, (int) ($this->input->get('offset') ?: 0));
        $order = trim((string) ($this->input->get('sort') ?: 'id'));
        $dir = strtoupper(trim((string) ($this->input->get('dir') ?: 'DESC')));

        $sortable = ['id', 'quote_number', 'issue_date', 'valid_until', 'total', 'status', 'created_at'];
        if (!in_array($order, $sortable, true)) $order = 'id';
        if (!in_array($dir, ['ASC', 'DESC'], true)) $dir = 'DESC';

        $this->db->select('q.*, c.firstname as client_firstname, c.lastname as client_lastname, c.company_name as client_company');
        $this->db->from('quotes q');
        $this->db->join('clients c', 'c.id = q.client_id', 'left');
        $this->db->where('q.company_id', $this->company_id);

        if ($status !== '') {
            $this->db->where('q.status', $status);
        }

        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('q.quote_number', $search);
            $this->db->or_like('c.firstname', $search);
            $this->db->or_like('c.lastname', $search);
            $this->db->or_like('c.company_name', $search);
            $this->db->group_end();
        }

        $total = $this->db->count_all_results('', false);
        $this->db->order_by($order, $dir);
        $quotes = $this->db->get('', $limit, $offset)->result();

        $this->success(['data' => $quotes, 'total' => $total]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $quote = $this->Quote_model->get($id);
        if (!$quote || $quote->company_id != $this->company_id) {
            $this->error('Devis introuvable', 404);
        }

        $quote = $this->Quote_model->get_with_items($id);
        $this->success($quote);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $input = $this->get_input();

        if (empty($input['issue_date'])) $this->error('Date d\'emission requise');

        $quote_number = $this->Quote_model->generate_number($this->company_id);

        $subtotal = 0;
        $tax_total = 0;
        $discount_total = 0;

        if (!empty($input['items']) && is_array($input['items'])) {
            foreach ($input['items'] as $item) {
                $qty = max(0.01, (float) ($item['quantity'] ?? 1));
                $price = max(0, (float) ($item['unit_price'] ?? 0));
                $tax_rate = max(0, (float) ($item['tax_rate'] ?? 0));
                $discount = max(0, min(100, (float) ($item['discount_percent'] ?? 0)));

                $line_subtotal = round($qty * $price, 2);
                $line_discount = round($line_subtotal * $discount / 100, 2);
                $line_after_discount = $line_subtotal - $line_discount;
                $line_tax = round($line_after_discount * $tax_rate / 100, 2);
                $line_total = round($line_after_discount + $line_tax, 2);

                $subtotal += $line_subtotal;
                $tax_total += $line_tax;
                $discount_total += $line_discount;
            }
        }

        $total = round($subtotal - $discount_total + $tax_total, 2);

        $data = [
            'company_id' => $this->company_id,
            'quote_number' => $quote_number,
            'client_id' => !empty($input['client_id']) ? intval($input['client_id']) : null,
            'status' => 'draft',
            'issue_date' => $input['issue_date'],
            'valid_until' => $input['valid_until'] ?? null,
            'subtotal' => $subtotal,
            'tax_total' => $tax_total,
            'discount_total' => $discount_total,
            'total' => $total,
            'notes' => trim($input['notes'] ?? ''),
            'terms' => trim($input['terms'] ?? ''),
            'created_by' => $this->user_id,
        ];

        $quote_id = $this->Quote_model->create($data);

        if (!empty($input['items']) && is_array($input['items'])) {
            foreach ($input['items'] as $item) {
                $this->save_quote_item($quote_id, $item);
            }
        }

        $this->success($this->Quote_model->get_with_items($quote_id), 'Devis cree');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $quote = $this->Quote_model->get($id);
        if (!$quote || $quote->company_id != $this->company_id) {
            $this->error('Devis introuvable', 404);
        }

        if ($quote->status !== 'draft') {
            $this->error('Seul un devis en brouillon peut etre modifie');
        }

        $input = $this->get_input();

        $subtotal = 0;
        $tax_total = 0;
        $discount_total = 0;

        if (!empty($input['items']) && is_array($input['items'])) {
            foreach ($input['items'] as $item) {
                $qty = max(0.01, (float) ($item['quantity'] ?? 1));
                $price = max(0, (float) ($item['unit_price'] ?? 0));
                $tax_rate = max(0, (float) ($item['tax_rate'] ?? 0));
                $discount = max(0, min(100, (float) ($item['discount_percent'] ?? 0)));

                $line_subtotal = round($qty * $price, 2);
                $line_discount = round($line_subtotal * $discount / 100, 2);
                $line_after_discount = $line_subtotal - $line_discount;
                $line_tax = round($line_after_discount * $tax_rate / 100, 2);
                $line_total = round($line_after_discount + $line_tax, 2);

                $subtotal += $line_subtotal;
                $tax_total += $line_tax;
                $discount_total += $line_discount;
            }
        }

        $total = round($subtotal - $discount_total + $tax_total, 2);

        $data = [
            'client_id' => isset($input['client_id']) ? intval($input['client_id']) : $quote->client_id,
            'issue_date' => $input['issue_date'] ?? $quote->issue_date,
            'valid_until' => $input['valid_until'] ?? $quote->valid_until,
            'subtotal' => $subtotal,
            'tax_total' => $tax_total,
            'discount_total' => $discount_total,
            'total' => $total,
            'notes' => trim($input['notes'] ?? $quote->notes),
            'terms' => trim($input['terms'] ?? $quote->terms),
        ];

        $this->Quote_model->update($id, $data);

        if (!empty($input['items']) && is_array($input['items'])) {
            $this->Quote_item_model->delete_by_quote($id);
            foreach ($input['items'] as $item) {
                $this->save_quote_item($id, $item);
            }
        }

        $this->success($this->Quote_model->get_with_items($id), 'Devis mis a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $quote = $this->Quote_model->get($id);
        if (!$quote || $quote->company_id != $this->company_id) {
            $this->error('Devis introuvable', 404);
        }

        $this->Quote_item_model->delete_by_quote($id);
        $this->Quote_model->delete($id);
        $this->success(null, 'Devis supprime');
    }

    public function update_status($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $quote = $this->Quote_model->get($id);
        if (!$quote || $quote->company_id != $this->company_id) {
            $this->error('Devis introuvable', 404);
        }

        $input = $this->get_input();
        $new_status = $input['status'] ?? '';

        $transitions = [
            'draft'     => ['sent'],
            'sent'      => ['accepted', 'rejected', 'expired'],
            'accepted'  => [],
            'rejected'  => [],
            'expired'   => [],
        ];

        if (!isset($transitions[$quote->status]) || !in_array($new_status, $transitions[$quote->status])) {
            $this->error('Transition de statut invalide');
        }

        $this->Quote_model->update($id, ['status' => $new_status]);
        $this->success(null, 'Statut mis a jour');
    }

    public function convert_to_invoice($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $quote = $this->Quote_model->get_with_items($id);
        if (!$quote || $quote->company_id != $this->company_id) {
            $this->error('Devis introuvable', 404);
        }

        if ($quote->status !== 'accepted') {
            $this->error('Seul un devis accepte peut etre converti en facture');
        }

        $invoice_number = $this->Invoice_model->generate_number($this->company_id, 'sale');

        $data = [
            'company_id' => $this->company_id,
            'number' => $invoice_number,
            'type' => 'sale',
            'client_id' => $quote->client_id,
            'status' => 'draft',
            'issue_date' => date('Y-m-d'),
            'due_date' => date('Y-m-d', strtotime('+30 days')),
            'subtotal' => $quote->subtotal,
            'tax_total' => $quote->tax_total,
            'discount_total' => $quote->discount_total,
            'total' => $quote->total,
            'notes' => $quote->notes,
            'terms' => $quote->terms,
            'created_by' => $this->user_id,
        ];

        $invoice_id = $this->Invoice_model->create($data);

        if (!empty($quote->items)) {
            foreach ($quote->items as $item) {
                $invoice_item_data = [
                    'invoice_id' => $invoice_id,
                    'product_id' => $item->product_id,
                    'description' => $item->description,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->unit_price,
                    'tax_rate' => $item->tax_rate,
                    'discount_percent' => $item->discount_percent,
                    'subtotal' => $item->subtotal,
                    'total' => $item->total,
                ];
                $this->Invoice_item_model->create($invoice_item_data);
            }
        }

        $this->Quote_model->update($id, ['status' => 'accepted']);

        $invoice = $this->Invoice_model->get_with_items($invoice_id);
        $this->success($invoice, 'Devis converti en facture');
    }

    private function save_quote_item($quote_id, $item)
    {
        $product_id = !empty($item['product_id']) ? intval($item['product_id']) : null;
        $description = trim($item['description'] ?? '');
        $qty = max(0.01, (float) ($item['quantity'] ?? 1));
        $price = max(0, (float) ($item['unit_price'] ?? 0));
        $tax_rate = max(0, (float) ($item['tax_rate'] ?? 0));
        $discount = max(0, min(100, (float) ($item['discount_percent'] ?? 0)));

        $line_subtotal = round($qty * $price, 2);
        $line_discount = round($line_subtotal * $discount / 100, 2);
        $line_after_discount = $line_subtotal - $line_discount;
        $line_tax = round($line_after_discount * $tax_rate / 100, 2);
        $line_total = round($line_after_discount + $line_tax, 2);

        $data = [
            'quote_id' => $quote_id,
            'product_id' => $product_id,
            'description' => $description,
            'quantity' => $qty,
            'unit_price' => $price,
            'tax_rate' => $tax_rate,
            'discount_percent' => $discount,
            'subtotal' => $line_subtotal,
            'total' => $line_total,
        ];

        return $this->Quote_item_model->create($data);
    }
}
