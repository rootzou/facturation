-- ============================================================
-- Migration: Ajout fournisseurs et factures d'achat
-- ============================================================

CREATE TABLE IF NOT EXISTS `suppliers` (
  `id` INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  `company_id` INT UNSIGNED NOT NULL,
  `uuid` CHAR(36) NOT NULL UNIQUE,
  `name` VARCHAR(200) NOT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `phone` VARCHAR(50) DEFAULT NULL,
  `mobile` VARCHAR(50) DEFAULT NULL,
  `address` TEXT,
  `city` VARCHAR(100) DEFAULT NULL,
  `postal_code` VARCHAR(20) DEFAULT NULL,
  `country` VARCHAR(100) DEFAULT 'Tunisie',
  `tax_id` VARCHAR(50) DEFAULT NULL,
  `registration_number` VARCHAR(50) DEFAULT NULL,
  `notes` TEXT,
  `active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

ALTER TABLE `invoices`
  ADD COLUMN `type` ENUM('sale','purchase') NOT NULL DEFAULT 'sale' AFTER `company_id`,
  ADD COLUMN `supplier_id` INT UNSIGNED DEFAULT NULL AFTER `client_id`,
  ADD FOREIGN KEY (`supplier_id`) REFERENCES `suppliers`(`id`) ON DELETE SET NULL;

ALTER TABLE `invoices` MODIFY `client_id` INT UNSIGNED DEFAULT NULL;

-- Seed suppliers
INSERT INTO `suppliers` (`company_id`, `uuid`, `name`, `email`, `phone`, `address`, `city`, `country`, `tax_id`, `registration_number`) VALUES
(1, UUID(), 'TechDistrib TN', 'contact@techdistrib.tn', '+216 71 888 999', 'Zone Industrielle Charguia II', 'Tunis', 'Tunisie', '9876543/M/A/000', 'B123456789'),
(1, UUID(), 'LogiPlus SARL', 'info@logiplus.tn', '+216 73 456 789', 'Route de la Marsa', 'Sfax', 'Tunisie', '8765432/M/A/000', 'B987654321'),
(2, UUID(), 'Global Supply', 'orders@globalsupply.tn', '+216 72 333 444', 'Avenue Habib Bourguiba', 'Sousse', 'Tunisie', '7654321/M/A/000', 'B456789123');

-- Seed purchase invoices for Tech Tunisie (IDs starting from high offset to avoid conflicts)
INSERT INTO `invoices` (`id`, `company_id`, `type`, `supplier_id`, `number`, `status`, `issue_date`, `due_date`, `subtotal`, `tax_total`, `discount_total`, `total`, `currency`, `notes`, `created_by`) VALUES
(100, 1, 'purchase', 1, 'FAC-2026-0001', 'paid', '2026-06-01', '2026-06-30', 4500.00, 855.00, 0, 5355.00, 'TND', 'Achat matériel informatique', 1),
(101, 1, 'purchase', 2, 'FAC-2026-0002', 'pending', '2026-06-15', '2026-07-15', 1230.50, 233.80, 0, 1464.30, 'TND', 'Fournitures de bureau', 1);

-- Seed items for purchase invoices
INSERT INTO `invoice_items` (`invoice_id`, `description`, `quantity`, `unit_price`, `tax_rate`, `discount_percent`, `subtotal`, `total`) VALUES
(100, 'Serveur Dell PowerEdge', 2, 1500.00, 19, 0, 3000.00, 3570.00),
(100, 'Switch Cisco 24 ports', 3, 500.00, 19, 0, 1500.00, 1785.00),
(101, 'Cartouche toner HP', 10, 45.00, 19, 0, 450.00, 535.50),
(101, 'Ramettes papier A4', 50, 3.50, 19, 0, 175.00, 208.25),
(101, 'Claviers + souris', 15, 25.00, 19, 0, 375.00, 446.25),
(101, 'Disques durs externes 1To', 5, 55.00, 19, 0, 275.00, 327.25);
