-- Add pending_verification status + transfer_declared_at column
ALTER TABLE `subscription_payments`
    MODIFY COLUMN `status` ENUM('pending','processing','pending_verification','completed','failed','rejected','refunded') NOT NULL DEFAULT 'pending',
    ADD COLUMN `transfer_declared_at` TIMESTAMP NULL DEFAULT NULL AFTER `bank_transfer_date`;
