-- ============================================================
-- Test Data for saas_facturation (company_id=1)
-- ============================================================

-- -------------------------------------------------------
-- 1. Produits physiques (avec stock)
-- -------------------------------------------------------
INSERT INTO products (company_id, category_id, name, description, unit_price, unit, tax_rate, reference, stock_quantity, type, active) VALUES
(1, 3, 'Serveur VPS 2Go', 'Serveur virtuel 2Go RAM, 2 vCPU, 50Go SSD', 1200.00, 'mois', 19.00, 'VPS-2G-01', 15, 'product', 1),
(1, 3, 'Serveur VPS 4Go', 'Serveur virtuel 4Go RAM, 4 vCPU, 100Go SSD', 2200.00, 'mois', 19.00, 'VPS-4G-01', 8, 'product', 1),
(1, 3, 'Disque Dur 1To', 'Disque dur externe 1To USB 3.0', 350.00, 'piece', 19.00, 'HDD-1T-01', 25, 'product', 1),
(1, 1, 'Câble RJ45 3m', 'Câble réseau catégorie 6', 15.00, 'piece', 19.00, 'CBL-RJ45-3', 100, 'product', 1),
(1, 3, 'Switch 8 ports', 'Switch Gigabit 8 ports', 450.00, 'piece', 19.00, 'SW-GB-8', 12, 'product', 1),
(1, 1, 'Webcam HD', 'Webcam 1080p avec micro', 180.00, 'piece', 19.00, 'WEB-HD-01', 30, 'product', 1);

-- -------------------------------------------------------
-- 2. Catégories de dépenses
-- -------------------------------------------------------
INSERT INTO expense_categories (company_id, name, description) VALUES
(1, 'Loyer', 'Loyer des bureaux'),
(1, 'Électricité', 'Factures STEG'),
(1, 'Internet', 'Abonnement internet et téléphonie'),
(1, 'Fournitures', 'Fournitures de bureau et consommables'),
(1, 'Transport', 'Déplacements et carburant'),
(1, 'Logiciels', 'Licences et abonnements logiciels'),
(1, 'Formation', 'Formation du personnel');

-- -------------------------------------------------------
-- 3. Nouvelles factures de vente (pour stock movements)
-- -------------------------------------------------------
INSERT INTO invoices (company_id, type, client_id, number, status, issue_date, due_date, subtotal, tax_total, total, created_by) VALUES
(1, 'sale', 4, 'FACT-2026-0011', 'pending', '2026-03-20', '2026-04-20', 1770.00, 336.30, 2106.30, 1),
(1, 'sale', 5, 'FACT-2026-0012', 'paid', '2026-03-01', '2026-03-31', 1360.00, 258.40, 1618.40, 1),
(1, 'sale', 2, 'FACT-2026-0013', 'draft', '2026-04-01', '2026-05-01', 5200.00, 988.00, 6188.00, 1);

-- On récupère les IDs dans des variables
SET @inv11 = LAST_INSERT_ID();
SET @inv12 = @inv11 + 1;
SET @inv13 = @inv11 + 2;

INSERT INTO invoice_items (invoice_id, product_id, description, quantity, unit_price, tax_rate, discount_percent, subtotal, total) VALUES
(@inv11, 13, 'Disque Dur 1To', 3, 350.00, 19.00, 0, 1050.00, 1249.50),
(@inv11, 14, 'Câble RJ45 3m', 50, 15.00, 19.00, 0, 750.00, 892.50),
(@inv11, 9, 'Nom de Domaine .tn', 1, 80.00, 19.00, 50, 40.00, 35.60),
(@inv12, 11, 'Serveur VPS 2Go', 2, 500.00, 19.00, 0, 1000.00, 1190.00),
(@inv12, 16, 'Webcam HD', 5, 72.00, 19.00, 0, 360.00, 428.40),
(@inv13, 2, 'Site E-commerce', 1, 4000.00, 19.00, 0, 4000.00, 4760.00),
(@inv13, 8, 'Hébergement Premium (6 mois)', 6, 200.00, 19.00, 0, 1200.00, 1428.00);

-- -------------------------------------------------------
-- 4. Nouvelles factures d'achat
-- -------------------------------------------------------
INSERT INTO invoices (company_id, type, supplier_id, number, status, issue_date, due_date, subtotal, tax_total, total, created_by) VALUES
(1, 'purchase', 1, 'FAC-2026-0003', 'paid', '2026-02-01', '2026-03-01', 2500.00, 475.00, 2975.00, 1),
(1, 'purchase', 2, 'FAC-2026-0004', 'overdue', '2026-03-15', '2026-04-15', 1800.00, 342.00, 2142.00, 1),
(1, 'purchase', 1, 'FAC-2026-0005', 'draft', '2026-04-01', '2026-05-01', 4200.00, 798.00, 4998.00, 1);

SET @inv102 = LAST_INSERT_ID();
SET @inv103 = @inv102 + 1;
SET @inv104 = @inv102 + 2;

INSERT INTO invoice_items (invoice_id, product_id, description, quantity, unit_price, tax_rate, discount_percent, subtotal, total) VALUES
(@inv102, 13, 'Disques durs 1To (lot de 5)', 5, 350.00, 19.00, 0, 1750.00, 2082.50),
(@inv102, 14, 'Câbles RJ45 (boîte de 50)', 2, 375.00, 19.00, 0, 750.00, 892.50),
(@inv103, 11, 'Serveur VPS 2Go (x2)', 2, 800.00, 19.00, 0, 1600.00, 1904.00),
(@inv103, 12, 'Serveur VPS 4Go', 1, 200.00, 19.00, 0, 200.00, 238.00),
(@inv104, 11, 'Serveur VPS 2Go (x5)', 5, 700.00, 19.00, 0, 3500.00, 4165.00),
(@inv104, 15, 'Switch 8 ports (x2)', 2, 350.00, 19.00, 0, 700.00, 833.00);

-- -------------------------------------------------------
-- 5. Mouvements de stock
-- -------------------------------------------------------
INSERT INTO stock_movements (company_id, product_id, movement_type, quantity, reference_type, reference_id, notes, created_by) VALUES
(1, 11, 'in', 20, 'purchase_order', NULL, 'Achat initial stock VPS 2Go', 1),
(1, 12, 'in', 10, 'purchase_order', NULL, 'Achat initial stock VPS 4Go', 1),
(1, 13, 'in', 30, 'purchase_order', NULL, 'Achat initial disques durs 1To', 1),
(1, 14, 'in', 200, 'purchase_order', NULL, 'Achat initial câbles RJ45', 1),
(1, 15, 'in', 15, 'purchase_order', NULL, 'Achat initial switchs', 1),
(1, 16, 'in', 40, 'purchase_order', NULL, 'Achat initial webcams', 1),
(1, 13, 'out', 3, 'invoice', @inv11, 'Facture Pharmacie Centrale', 1),
(1, 14, 'out', 50, 'invoice', @inv11, 'Facture Pharmacie Centrale', 1),
(1, 11, 'out', 2, 'invoice', @inv12, 'Facture Salma Bouzid', 1),
(1, 16, 'out', 5, 'invoice', @inv12, 'Facture Salma Bouzid', 1),
(1, 15, 'out', 1, 'invoice', @inv13, 'Facture Hôtel Royal Beach', 1),
(1, 13, 'out', 2, 'invoice', @inv13, 'Facture Hôtel Royal Beach', 1),
(1, 11, 'adjustment', -3, NULL, NULL, 'Ajustement inventaire (produits défectueux)', 1);

-- -------------------------------------------------------
-- 6. Alertes de stock
-- -------------------------------------------------------
INSERT INTO stock_alerts (company_id, product_id, threshold, is_active) VALUES
(1, 11, 5, 1),
(1, 12, 3, 1),
(1, 13, 5, 1),
(1, 15, 3, 1),
(1, 8, 2, 1),
(1, 9, 5, 1);

-- -------------------------------------------------------
-- 7. Dépenses
-- -------------------------------------------------------
INSERT INTO expenses (company_id, category_id, description, amount, expense_date, payment_method, reference, notes, created_by) VALUES
(1, 1, 'Loyer janvier 2026', 2500.00, '2026-01-05', 'bank_transfer', 'LOY-JAN26', 'Loyer bureaux Espace Tunis', 1),
(1, 1, 'Loyer février 2026', 2500.00, '2026-02-05', 'bank_transfer', 'LOY-FEB26', NULL, 1),
(1, 1, 'Loyer mars 2026', 2500.00, '2026-03-05', 'bank_transfer', 'LOY-MAR26', NULL, 1),
(1, 1, 'Loyer avril 2026', 2500.00, '2026-04-05', 'bank_transfer', 'LOY-AVR26', NULL, 1),
(1, 1, 'Loyer mai 2026', 2500.00, '2026-05-05', 'bank_transfer', 'LOY-MAI26', NULL, 1),
(1, 2, 'Facture STEG janvier', 680.50, '2026-01-15', 'bank_transfer', 'STEG-JAN26', NULL, 1),
(1, 2, 'Facture STEG février', 720.00, '2026-02-15', 'bank_transfer', 'STEG-FEB26', NULL, 1),
(1, 2, 'Facture STEG mars', 590.30, '2026-03-15', 'bank_transfer', 'STEG-MAR26', NULL, 1),
(1, 3, 'Abonnement fibre pro', 299.00, '2026-01-10', 'bank_transfer', 'NET-JAN26', 'Fibre 100Mo pro', 1),
(1, 3, 'Abonnement fibre pro', 299.00, '2026-02-10', 'bank_transfer', 'NET-FEB26', NULL, 1),
(1, 3, 'Abonnement fibre pro', 299.00, '2026-03-10', 'bank_transfer', 'NET-MAR26', NULL, 1),
(1, 4, 'Cartouches d''encre', 240.00, '2026-01-20', 'cash', 'FOUR-CART-01', 'Cartouches HP LaserJet', 1),
(1, 4, 'Papier A4 (5 ramettes)', 125.00, '2026-02-20', 'cash', 'FOUR-PAP-01', 'Papier blanc 80g', 1),
(1, 5, 'Carburant janvier', 180.00, '2026-01-25', 'cash', 'CARB-JAN26', NULL, 1),
(1, 5, 'Carburant février', 195.00, '2026-02-25', 'cash', 'CARB-FEB26', NULL, 1),
(1, 5, 'Course taxi Sousse', 45.00, '2026-03-12', 'cash', 'TAXI-01', 'Déplacement client', 1),
(1, 6, 'Suite JetBrains annuel', 1200.00, '2026-01-01', 'credit_card', 'JB-2026', 'PhpStorm + WebStorm', 1),
(1, 6, 'Slack Pro équipe', 420.00, '2026-01-01', 'credit_card', 'SLACK-2026', '5 users 1 an', 1),
(1, 6, 'GitHub Enterprise', 600.00, '2026-01-01', 'credit_card', 'GH-2026', NULL, 1),
(1, 7, 'Formation Symfony 7', 1500.00, '2026-02-10', 'bank_transfer', 'FORM-SF-01', '2 développeurs', 1);

-- -------------------------------------------------------
-- 8. Nouveaux devis
-- -------------------------------------------------------
INSERT INTO quotes (company_id, quote_number, client_id, status, issue_date, valid_until, subtotal, tax_total, discount_total, total, notes, created_by) VALUES
(1, 'DEV-2026-0002', 2, 'sent', '2026-03-01', '2026-04-01', 8000.00, 1520.00, 0.00, 9520.00, 'Proposition site e-commerce premium', 1),
(1, 'DEV-2026-0003', 4, 'accepted', '2026-02-15', '2026-03-15', 3500.00, 595.00, 350.00, 3745.00, 'Refonte site - remise 10%', 1),
(1, 'DEV-2026-0004', 3, 'draft', '2026-04-01', '2026-05-01', 12500.00, 2375.00, 0.00, 14875.00, 'App mobile e-commerce', 1),
(1, 'DEV-2026-0005', 5, 'rejected', '2026-03-20', '2026-04-20', 4500.00, 855.00, 0.00, 5355.00, 'Pack réseaux sociaux', 1),
(1, 'DEV-2026-0006', 1, 'expired', '2026-01-10', '2026-02-10', 6000.00, 1140.00, 0.00, 7140.00, 'Site vitrine + hébergement 12 mois', 1);

INSERT INTO quote_items (quote_id, product_id, description, quantity, unit_price, tax_rate, discount_percent, subtotal, total) VALUES
(2, 2, 'Site E-commerce', 1, 8000.00, 19.00, 0, 8000.00, 9520.00),
(3, 1, 'Refonte site vitrine', 1, 2500.00, 19.00, 0, 2500.00, 2975.00),
(3, 4, 'Maintenance 2 mois', 2, 500.00, 19.00, 50, 1000.00, 770.00),
(4, 3, 'Application Mobile', 1, 12500.00, 19.00, 0, 12500.00, 14875.00),
(5, 7, 'Pack Réseaux Sociaux 3 mois', 3, 1500.00, 19.00, 0, 4500.00, 5355.00),
(6, 1, 'Site Vitrine', 1, 2500.00, 19.00, 0, 2500.00, 2975.00),
(6, 8, 'Hébergement Premium 12 mois', 12, 120.00, 19.00, 0, 3500.00, 4165.00);

-- -------------------------------------------------------
-- 9. Paiements supplémentaires
-- -------------------------------------------------------
INSERT INTO payments (company_id, invoice_id, amount, payment_date, payment_method, reference, notes, created_by) VALUES
(1, @inv12, 1618.40, '2026-03-05', 'bank_transfer', 'VIR-SALMA-01', 'Paiement intégral', 1),
(1, @inv102, 2975.00, '2026-02-15', 'check', 'CHQ-00123', 'Chèque banque', 1),
(1, @inv11, 1000.00, '2026-03-25', 'bank_transfer', 'V-PHAR-01', 'Acompte 50%', 1);

-- -------------------------------------------------------
-- 10. Contacts additionnels
-- -------------------------------------------------------
INSERT INTO contacts (company_id, client_id, firstname, lastname, email, phone, position, is_primary) VALUES
(1, 1, 'Karim', 'Jaziri', 'k.jaziri@banquezitouna.tn', '+216 71 234 567', 'Directeur IT', 1),
(1, 1, 'Senda', 'Gharbi', 's.gharbi@banquezitouna.tn', '+216 71 234 568', 'Chef de projet', 0),
(1, 2, 'Mehdi', 'Kacem', 'm.kacem@royalbeach.tn', '+216 72 345 678', 'Directeur Marketing', 1);
