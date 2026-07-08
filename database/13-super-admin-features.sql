-- ============================================================
-- Professional Super Admin Features — Database Schema
-- ============================================================

-- 1. Platform Notifications
CREATE TABLE IF NOT EXISTS `notifications` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `title` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `type` ENUM('info','warning','success','danger') NOT NULL DEFAULT 'info',
    `target` ENUM('all','company','user') NOT NULL DEFAULT 'all',
    `target_id` INT UNSIGNED DEFAULT NULL,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_type` (`type`),
    INDEX `idx_target` (`target`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Audit Logs
CREATE TABLE IF NOT EXISTS `audit_logs` (
    `id` BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `user_id` INT UNSIGNED DEFAULT NULL,
    `user_email` VARCHAR(100) DEFAULT NULL,
    `action` VARCHAR(100) NOT NULL,
    `entity_type` VARCHAR(50) DEFAULT NULL,
    `entity_id` INT UNSIGNED DEFAULT NULL,
    `details` JSON DEFAULT NULL,
    `ip_address` VARCHAR(45) DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_user` (`user_id`),
    INDEX `idx_action` (`action`),
    INDEX `idx_entity` (`entity_type`, `entity_id`),
    INDEX `idx_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Support Tickets
CREATE TABLE IF NOT EXISTS `support_tickets` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `uuid` CHAR(36) NOT NULL UNIQUE,
    `company_id` INT UNSIGNED NOT NULL,
    `user_id` INT UNSIGNED NOT NULL,
    `subject` VARCHAR(200) NOT NULL,
    `message` TEXT NOT NULL,
    `category` ENUM('billing','technical','account','feature','other') NOT NULL DEFAULT 'other',
    `priority` ENUM('low','normal','high','urgent') NOT NULL DEFAULT 'normal',
    `status` ENUM('open','in_progress','waiting_client','resolved','closed') NOT NULL DEFAULT 'open',
    `assigned_to` INT UNSIGNED DEFAULT NULL,
    `resolved_at` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
    INDEX `idx_status` (`status`),
    INDEX `idx_company` (`company_id`),
    INDEX `idx_priority` (`priority`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `ticket_messages` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `ticket_id` INT UNSIGNED NOT NULL,
    `user_id` INT UNSIGNED NOT NULL,
    `message` TEXT NOT NULL,
    `is_admin` TINYINT(1) NOT NULL DEFAULT 0,
    `attachments` JSON DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`ticket_id`) REFERENCES `support_tickets`(`id`) ON DELETE CASCADE,
    INDEX `idx_ticket` (`ticket_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Platform Invoices (invoices SaaS Pro sends to clients)
CREATE TABLE IF NOT EXISTS `platform_invoices` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `company_id` INT UNSIGNED NOT NULL,
    `subscription_payment_id` INT UNSIGNED DEFAULT NULL,
    `number` VARCHAR(50) NOT NULL UNIQUE,
    `amount` DECIMAL(12,2) NOT NULL,
    `tax_amount` DECIMAL(12,2) NOT NULL DEFAULT 0,
    `total_amount` DECIMAL(12,2) NOT NULL,
    `status` ENUM('draft','sent','paid','overdue','cancelled') NOT NULL DEFAULT 'draft',
    `due_date` DATE DEFAULT NULL,
    `paid_at` TIMESTAMP NULL DEFAULT NULL,
    `notes` TEXT DEFAULT NULL,
    `pdf_url` VARCHAR(255) DEFAULT NULL,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
    INDEX `idx_company` (`company_id`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Coupons / Promo Codes
CREATE TABLE IF NOT EXISTS `coupons` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(50) NOT NULL UNIQUE,
    `description` TEXT DEFAULT NULL,
    `discount_type` ENUM('percentage','fixed') NOT NULL DEFAULT 'percentage',
    `discount_value` DECIMAL(10,2) NOT NULL,
    `max_uses` INT UNSIGNED DEFAULT NULL,
    `used_count` INT UNSIGNED NOT NULL DEFAULT 0,
    `min_amount` DECIMAL(12,2) DEFAULT NULL,
    `plan_id` INT UNSIGNED DEFAULT NULL,
    `valid_from` DATE DEFAULT NULL,
    `valid_until` DATE DEFAULT NULL,
    `active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX `idx_code` (`code`),
    INDEX `idx_active` (`active`),
    INDEX `idx_valid` (`valid_from`, `valid_until`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Email Templates
CREATE TABLE IF NOT EXISTS `email_templates` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(100) NOT NULL UNIQUE,
    `name` VARCHAR(200) NOT NULL,
    `subject` VARCHAR(255) NOT NULL,
    `body` TEXT NOT NULL,
    `variables` JSON DEFAULT NULL,
    `active` TINYINT(1) NOT NULL DEFAULT 1,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed default email templates
INSERT INTO `email_templates` (`code`, `name`, `subject`, `body`, `variables`) VALUES
('welcome', 'Bienvenue', 'Bienvenue sur SaaS Pro !', '<h2>Bonjour {{firstname}},</h2><p>Votre compte SaaS Pro a ete cree avec succes.</p><p>Vous pouvez des a present vous connecter et commencer a utiliser nos services.</p><p>Cordialement,<br>L\'equipe SaaS Pro</p>', '[\"firstname\", \"lastname\", \"email\", \"company\"]'),
('payment_confirmed', 'Paiement confirme', 'Votre paiement de {{amount}} TND a ete confirme', '<h2>Bonjour {{firstname}},</h2><p>Votre paiement de <strong>{{amount}} TND</strong> pour le plan <strong>{{plan_name}}</strong> a ete confirme.</p><p>Votre abonnement est maintenant actif.</p><p>Reference: {{reference}}</p>', '[\"firstname\", \"amount\", \"plan_name\", \"reference\", \"company\"]'),
('payment_pending', 'Paiement en attente', 'Votre virement de {{amount}} TND est en cours de verification', '<h2>Bonjour {{firstname}},</h2><p>Nous avons bien recu votre declaration de virement de <strong>{{amount}} TND</strong>.</p><p>Votre paiement est en cours de verification par notre equipe. Vous serez notifie des l\'activation.</p>', '[\"firstname\", \"amount\", \"plan_name\", \"reference\", \"company\"]'),
('ticket_created', 'Ticket cree', 'Votre ticket #{{ticket_id}} a ete cree', '<h2>Bonjour {{firstname}},</h2><p>Votre ticket de support #{{ticket_id}} a ete cree avec succes.</p><p>Sujet: {{subject}}</p><p>Nous vous repondrons dans les plus brefs delais.</p>', '[\"firstname\", \"ticket_id\", \"subject\", \"company\"]');

-- 7. Feature Flags
CREATE TABLE IF NOT EXISTS `feature_flags` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(100) NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `description` TEXT DEFAULT NULL,
    `enabled` TINYINT(1) NOT NULL DEFAULT 1,
    `target_type` ENUM('global','company','plan') NOT NULL DEFAULT 'global',
    `target_id` INT UNSIGNED DEFAULT NULL,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY `uk_flag` (`code`, `target_type`, `target_id`),
    INDEX `idx_code` (`code`),
    INDEX `idx_target` (`target_type`, `target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed global feature flags
INSERT INTO `feature_flags` (`code`, `name`, `description`, `enabled`, `target_type`) VALUES
('multi_currency', 'Multi-devise', 'Activer la gestion de plusieurs devises', 1, 'global'),
('export_pdf', 'Export PDF', 'Activer l\'export PDF des factures et devis', 1, 'global'),
('email_notifications', 'Notifications email', 'Activer l\'envoi d\'emails automatiques', 1, 'global'),
('two_factor_auth', 'Authentification 2 facteurs', 'Activer la double authentification', 0, 'global');

-- 8. API Tokens
CREATE TABLE IF NOT EXISTS `api_tokens` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `company_id` INT UNSIGNED NOT NULL,
    `name` VARCHAR(200) NOT NULL,
    `token` VARCHAR(64) NOT NULL UNIQUE,
    `permissions` JSON NOT NULL DEFAULT ('["read"]'),
    `last_used_at` TIMESTAMP NULL DEFAULT NULL,
    `expires_at` TIMESTAMP NULL DEFAULT NULL,
    `active` TINYINT(1) NOT NULL DEFAULT 1,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
    INDEX `idx_token` (`token`),
    INDEX `idx_company` (`company_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Maintenance logs
CREATE TABLE IF NOT EXISTS `maintenance_logs` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `message` TEXT NOT NULL,
    `started_at` TIMESTAMP NULL DEFAULT NULL,
    `ended_at` TIMESTAMP NULL DEFAULT NULL,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
