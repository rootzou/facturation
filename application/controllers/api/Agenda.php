<?php
defined('BASEPATH') OR exit('No direct script access allowed');

class Agenda extends MY_Controller
{
    public function __construct()
    {
        parent::__construct();
        $this->load->model('Agenda_model');
        $this->load->library('Auth_lib');
        $this->ensure_table();
    }

    private function ensure_table()
    {
        if ($this->db->table_exists('agenda_items')) {
            return;
        }

        $sql = <<<SQL
CREATE TABLE IF NOT EXISTS `agenda_items` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `company_id` INT UNSIGNED NOT NULL,
  `title` VARCHAR(200) NOT NULL,
  `description` TEXT,
  `type` ENUM('appointment','event') NOT NULL DEFAULT 'appointment',
  `start_at` DATETIME NOT NULL,
  `end_at` DATETIME DEFAULT NULL,
  `location` VARCHAR(255) DEFAULT NULL,
  `all_day` TINYINT(1) NOT NULL DEFAULT 0,
  `reminder_minutes` INT UNSIGNED NOT NULL DEFAULT 15,
  `status` ENUM('scheduled','done','canceled') NOT NULL DEFAULT 'scheduled',
  `client_id` INT UNSIGNED DEFAULT NULL,
  `assigned_to` INT UNSIGNED DEFAULT NULL,
  `created_by` INT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_agenda_company_start` (`company_id`, `start_at`),
  INDEX `idx_agenda_company_type` (`company_id`, `type`),
  CONSTRAINT `fk_agenda_company` FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_agenda_client` FOREIGN KEY (`client_id`) REFERENCES `clients`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_agenda_assigned_to` FOREIGN KEY (`assigned_to`) REFERENCES `users`(`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_agenda_created_by` FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
SQL;

        $this->db->query($sql);
    }

    private function normalize_datetime($value)
    {
        if (empty($value)) return null;
        $value = str_replace('T', ' ', trim((string) $value));
        if (strlen($value) === 16) {
            $value .= ':00';
        }
        return $value;
    }

    private function is_past_datetime($value)
    {
        $normalized = $this->normalize_datetime($value);
        if (!$normalized) return false;
        return strtotime($normalized) < strtotime(date('Y-m-d H:i:s'));
    }

    public function index()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $filters = ['company_id' => $this->company_id];
        if ($this->input->get('type')) $filters['type'] = $this->input->get('type');
        if ($this->input->get('status')) $filters['status'] = $this->input->get('status');

        $search = trim((string) $this->input->get('search'));
        $from = $this->input->get('from');
        $to = $this->input->get('to');
        $limit = $this->input->get('limit') ?: 20;
        $offset = $this->input->get('offset') ?: 0;
        $order = $this->input->get('sort') ?: 'start_at';
        $dir = strtoupper($this->input->get('dir') ?: 'ASC');

        if (!$this->db->table_exists('agenda_items')) {
            $this->success([
                'data' => [],
                'total' => 0,
                'limit' => (int) $limit,
                'offset' => (int) $offset
            ]);
        }

        $this->db->from('agenda_items');
        $this->db->where('company_id', $this->company_id);

        if (!empty($filters['type'])) $this->db->where('type', $filters['type']);
        if (!empty($filters['status'])) $this->db->where('status', $filters['status']);
        if ($search !== '') {
            $this->db->group_start();
            $this->db->like('title', $search);
            $this->db->or_like('description', $search);
            $this->db->or_like('location', $search);
            $this->db->group_end();
        }
        if ($from) $this->db->where('start_at >=', $from . ' 00:00:00');
        if ($to) $this->db->where('start_at <=', $to . ' 23:59:59');

        $total = $this->db->count_all_results('', false);
        $this->db->order_by(in_array($order, $this->Agenda_model->sortable, true) ? $order : 'start_at', in_array($dir, ['ASC', 'DESC'], true) ? $dir : 'ASC');
        $items = $this->db->get('', $limit, $offset)->result();

        $this->success([
            'data' => $items,
            'total' => $total,
            'limit' => (int) $limit,
            'offset' => (int) $offset
        ]);
    }

    public function notifications()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        if (!$this->db->table_exists('agenda_items')) {
            $this->success(['data' => [], 'total' => 0]);
        }

        $items = $this->Agenda_model->get_notifications($this->company_id, 30);
        $now = new DateTime();

        $notifications = array_values(array_filter(array_map(function ($item) use ($now) {
            try {
                $start = new DateTime($item->start_at);
                $minutesLeft = (int) floor(($start->getTimestamp() - $now->getTimestamp()) / 60);
                $item->minutes_left = $minutesLeft;
                $item->notify_at = date('Y-m-d H:i:s', strtotime('-' . (int) $item->reminder_minutes . ' minutes', strtotime($item->start_at)));
                return $item;
            } catch (Exception $e) {
                return null;
            }
        }, $items)));

        $this->success(['data' => $notifications, 'total' => count($notifications)]);
    }

    public function show($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->ensure_table();
        $item = $this->Agenda_model->get($id);
        if (!$item || $item->company_id != $this->company_id) {
            $this->error('Element introuvable', 404);
        }
        $this->success($item);
    }

    public function create()
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->ensure_table();
        $input = $this->get_input();
        if (empty($input['title']) || empty($input['start_at'])) $this->error('Titre et date de debut requis');
        if ($this->is_past_datetime($input['start_at'])) {
            $this->error('La date de debut ne peut pas etre dans le passe', 422);
        }

        $data = [
            'company_id' => $this->company_id,
            'title' => $input['title'],
            'description' => $input['description'] ?? '',
            'type' => $input['type'] ?? 'appointment',
            'start_at' => $this->normalize_datetime($input['start_at']),
            'end_at' => $this->normalize_datetime($input['end_at']),
            'location' => $input['location'] ?? '',
            'all_day' => !empty($input['all_day']) ? 1 : 0,
            'reminder_minutes' => $input['reminder_minutes'] ?? 15,
            'status' => $input['status'] ?? 'scheduled',
            'client_id' => $input['client_id'] ?? null,
            'assigned_to' => $input['assigned_to'] ?? null,
            'created_by' => $this->user_id
        ];

        $id = $this->Agenda_model->create($data);
        $this->success($this->Agenda_model->get($id), 'Element agenda cree');
    }

    public function update($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->ensure_table();
        $item = $this->Agenda_model->get($id);
        if (!$item || $item->company_id != $this->company_id) {
            $this->error('Element introuvable', 404);
        }

        $input = $this->get_input();
        $allowed = ['title', 'description', 'type', 'start_at', 'end_at', 'location', 'all_day', 'reminder_minutes', 'status', 'client_id', 'assigned_to'];
        $data = [];
        foreach ($allowed as $field) {
            if (isset($input[$field])) {
                $data[$field] = in_array($field, ['start_at', 'end_at'], true)
                    ? $this->normalize_datetime($input[$field])
                    : $input[$field];
            }
        }

        $this->Agenda_model->update($id, $data);
        $this->success(null, 'Element agenda mis a jour');
    }

    public function delete($id)
    {
        if (!$this->auth_lib->validate_token()) $this->error('Non authentifie', 401);

        $this->ensure_table();
        $item = $this->Agenda_model->get($id);
        if (!$item || $item->company_id != $this->company_id) {
            $this->error('Element introuvable', 404);
        }

        $this->Agenda_model->delete($id);
        $this->success(null, 'Element agenda supprime');
    }
}
