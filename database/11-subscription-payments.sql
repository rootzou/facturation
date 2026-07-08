-- ============================================================
-- Subscription Payments Table
-- Tracks payments from tenant companies to super admin
-- Supports: CB (carte bancaire via Paymee) & Virement bancaire
-- ============================================================

CREATE TABLE IF NOT EXISTS `subscription_payments` (
    `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    `company_id` INT UNSIGNED NOT NULL,
    `plan_id` INT UNSIGNED NOT NULL,
    `amount` DECIMAL(12,2) NOT NULL,
    `billing_cycle` ENUM('monthly','yearly') NOT NULL DEFAULT 'monthly',
    `payment_method` ENUM('card','bank_transfer') NOT NULL DEFAULT 'card',
    `status` ENUM('pending','processing','completed','failed','rejected','refunded') NOT NULL DEFAULT 'pending',
    `reference` VARCHAR(100) DEFAULT NULL,
    `paymee_token` VARCHAR(255) DEFAULT NULL,
    `paymee_transaction_id` VARCHAR(100) DEFAULT NULL,
    `bank_slip_original` VARCHAR(255) DEFAULT NULL,
    `bank_slip_small` VARCHAR(255) DEFAULT NULL,
    `bank_name` VARCHAR(100) DEFAULT NULL,
    `bank_transfer_date` DATE DEFAULT NULL,
    `notes` TEXT DEFAULT NULL,
    `paid_at` TIMESTAMP NULL DEFAULT NULL,
    `confirmed_by` INT UNSIGNED DEFAULT NULL,
    `confirmed_at` TIMESTAMP NULL DEFAULT NULL,
    `created_by` INT UNSIGNED DEFAULT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`plan_id`) REFERENCES `plans`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`confirmed_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL,
    INDEX `idx_company` (`company_id`),
    INDEX `idx_status` (`status`),
    INDEX `idx_reference` (`reference`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add bank info to companies for wire transfer instructions
ALTER TABLE `companies`
    ADD COLUMN `bank_name` VARCHAR(200) DEFAULT NULL AFTER `registration_number`,
    ADD COLUMN `bank_iban` VARCHAR(50) DEFAULT NULL AFTER `bank_name`,
    ADD COLUMN `bank_bic` VARCHAR(20) DEFAULT NULL AFTER `bank_iban`,
    ADD COLUMN `bank_holder` VARCHAR(200) DEFAULT NULL AFTER `bank_bic`;

-- Seed default bank info for super admin (company 1)
UPDATE `companies` SET
    `bank_name` = 'Amen Bank Tunis',
    `bank_iban` = 'TN59 1000 1234 5678 9012 3456',
    `bank_bic` = 'AMTNTTTX',
    `bank_holder` = 'SaaS Pro Tunisia'
WHERE `id` = 1;
