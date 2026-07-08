USE `saas_facturation`;

-- ============================================================
-- MODULE FACTURATION - CATÉGORIES DE PRODUITS
-- ============================================================
INSERT INTO `product_categories` (`company_id`, `name`, `description`) VALUES
(1, 'Développement Web', 'Services de développement de sites et applications web'),
(1, 'Design & Marketing', 'Services de design graphique et marketing digital'),
(1, 'Hébergement', 'Forfaits d''hébergement et maintenance'),
(2, 'Développement', 'Services de développement logiciel'),
(3, 'Services IT', 'Services informatiques divers');

-- ============================================================
-- MODULE FACTURATION - PRODUITS/SERVICES
-- ============================================================
INSERT INTO `products` (`company_id`, `category_id`, `name`, `description`, `unit_price`, `unit`, `tax_rate`, `reference`, `type`, `active`) VALUES
-- Tech Tunisie (company_id=1)
(1, 1, 'Site Vitrine', 'Site web vitrine 5 pages responsive', 2500.00, 'projet', 19.00, 'DEV-001', 'service', 1),
(1, 1, 'Site E-commerce', 'Boutique en ligne complète avec paiement', 8000.00, 'projet', 19.00, 'DEV-002', 'service', 1),
(1, 1, 'Application Mobile', 'Application iOS/Android', 15000.00, 'projet', 19.00, 'DEV-003', 'service', 1),
(1, 1, 'Maintenance Mensuelle', 'Maintenance et mise à jour site web', 500.00, 'mois', 19.00, 'MAINT-001', 'service', 1),
(1, 2, 'Logo & Identité', 'Création logo + charte graphique', 1200.00, 'forfait', 19.00, 'DES-001', 'service', 1),
(1, 2, 'Campagne Google Ads', 'Campagne publicitaire Google', 3000.00, 'campagne', 19.00, 'MKT-001', 'service', 1),
(1, 2, 'Pack Réseaux Sociaux', 'Gestion de 3 réseaux sociaux/mois', 1500.00, 'mois', 19.00, 'MKT-002', 'service', 1),
(1, 3, 'Hébergement Premium', 'Hébergement serveur dédié/ans', 600.00, 'an', 19.00, 'HEB-001', 'product', 1),
(1, 3, 'Nom de Domaine .tn', 'Enregistrement domaine .tn', 80.00, 'an', 19.00, 'DOM-001', 'product', 1),
(1, 3, 'Licence SSL', 'Certificat SSL Let''s Encrypt', 200.00, 'an', 19.00, 'SSL-001', 'product', 1);

-- ============================================================
-- MODULE FACTURATION - CLIENTS
-- ============================================================
INSERT INTO `clients` (`company_id`, `uuid`, `type`, `firstname`, `lastname`, `company_name`, `email`, `phone`, `mobile`, `address`, `city`, `country`, `active`) VALUES
-- Clients Tech Tunisie
(1, '1d4f7896-10fa-4173-8697-81eff91bd7ac', 'company', NULL, NULL, 'Banque Zitouna', 'contact@banquezitouna.tn', '+216 71 555 111', '+216 98 111 222', '15 Avenue Mohamed V', 'Tunis', 'Tunisie', 1),
(1, '1be6acec-bee2-48cd-bd19-8317f8fe1987', 'company', NULL, NULL, 'Hôtel Royal Beach', 'reservation@royalbeach.tn', '+216 72 333 444', '+216 50 555 666', 'Boulevard de la Corniche', 'Hammamet', 'Tunisie', 1),
(1, 'd528545e-40d9-43a4-a4a5-b04646f7e0a1', 'individual', 'Fathi', 'Mejri', NULL, 'fathi.mejri@email.tn', NULL, '+216 22 333 444', 'Rue des Oliviers', 'Nabeul', 'Tunisie', 1),
(1, 'dd5c2c1a-9585-4bab-8d3c-617a90103217', 'company', NULL, NULL, 'Pharmacie Centrale', 'commandes@pharmaciecentrale.tn', '+216 73 222 111', '+216 55 777 888', '12 Avenue Farhat Hached', 'Sousse', 'Tunisie', 1),
(1, '0ce01e78-994f-4e1c-b2ea-b085ef5ea3de', 'individual', 'Salma', 'Bouzid', NULL, 'salma.bouzid@email.tn', NULL, '+216 24 555 777', 'Appartement 4B, Résidence Les Pins', 'Tunis', 'Tunisie', 1),

-- Clients DigiMarket (company_id=2)
(2, '76c33a0d-9961-43bc-90b3-f7484fd92980', 'company', NULL, NULL, 'Restaurant Le Pacha', 'info@lepacha.tn', '+216 73 111 222', '+216 50 222 333', 'Route Touristique', 'Sousse', 'Tunisie', 1),
(2, '4627d2c3-1761-4829-933e-b541f506762a', 'individual', 'Hichem', 'Ben Salah', NULL, 'hichem.salah@email.tn', NULL, '+216 21 333 444', 'Cité Ennasr', 'Tunis', 'Tunisie', 1),

-- Clients Global Services (company_id=3)
(3, 'ee0b1106-5761-49fe-bf6b-d94ebedf8e8f', 'company', NULL, NULL, 'Clinique Ibn Sina', 'contact@clinique-ibnsina.tn', '+216 71 888 999', '+216 98 000 111', 'Rue de l''Hôpital', 'Tunis', 'Tunisie', 1),
(3, '02d61e6b-0a44-4702-abc3-fb2076bfcd24', 'company', NULL, NULL, 'École Polytechnique', 'info@polytechnique.tn', '+216 72 444 555', '+216 55 666 777', 'Campus Universitaire', 'Sfax', 'Tunisie', 1);

-- ============================================================
-- MODULE FACTURATION - FACTURES
-- ============================================================
INSERT INTO `invoices` (`company_id`, `client_id`, `number`, `status`, `issue_date`, `due_date`, `paid_date`, `subtotal`, `tax_total`, `total`, `currency`, `notes`, `created_by`) VALUES
-- Tech Tunisie invoices
(1, 1, 'FACT-2026-0001', 'paid', '2026-01-15', '2026-02-15', '2026-01-28', 8000.00, 1520.00, 9520.00, 'TND', 'Site e-commerce - Déploiement initial', 1),
(1, 1, 'FACT-2026-0002', 'paid', '2026-02-01', '2026-03-01', '2026-02-20', 500.00, 95.00, 595.00, 'TND', 'Maintenance janvier 2026', 1),
(1, 2, 'FACT-2026-0003', 'paid', '2026-03-10', '2026-04-10', '2026-03-25', 2500.00, 475.00, 2975.00, 'TND', 'Site vitrine - 50% acompte', 1),
(1, 2, 'FACT-2026-0004', 'paid', '2026-04-01', '2026-05-01', '2026-04-15', 2500.00, 475.00, 2975.00, 'TND', 'Site vitrine - Solde final', 1),
(1, 3, 'FACT-2026-0005', 'paid', '2026-04-15', '2026-05-15', '2026-05-01', 1200.00, 228.00, 1428.00, 'TND', 'Création logo identité visuelle', 1),
(1, 4, 'FACT-2026-0006', 'paid', '2026-05-01', '2026-06-01', '2026-05-20', 3000.00, 570.00, 3570.00, 'TND', 'Campagne Google Ads - Mai 2026', 1),
(1, 1, 'FACT-2026-0007', 'pending', '2026-05-15', '2026-06-15', NULL, 1500.00, 285.00, 1785.00, 'TND', 'Pack réseaux sociaux - Mai 2026', 1),
(1, 4, 'FACT-2026-0008', 'overdue', '2026-04-01', '2026-05-01', NULL, 600.00, 114.00, 714.00, 'TND', 'Hébergement premium 2026-2027', 1),
(1, 5, 'FACT-2026-0009', 'draft', '2026-06-01', '2026-07-01', NULL, 15000.00, 2850.00, 17850.00, 'TND', 'Application mobile - Devis préliminaire', 1),
(1, 3, 'FACT-2026-0010', 'pending', '2026-06-10', '2026-07-10', NULL, 200.00, 38.00, 238.00, 'TND', 'Licence SSL - Renouvellement', 1),

-- DigiMarket invoices
(2, 6, 'FACT-2026-0001', 'paid', '2026-04-01', '2026-05-01', '2026-04-20', 3500.00, 665.00, 4165.00, 'TND', 'Site e-commerce restaurant', 4),
(2, 7, 'FACT-2026-0002', 'pending', '2026-05-15', '2026-06-15', NULL, 1500.00, 285.00, 1785.00, 'TND', 'Pack réseaux sociaux - Mai 2026', 4),

-- Global Services invoices
(3, 8, 'FACT-2026-0001', 'paid', '2026-04-10', '2026-05-10', '2026-04-30', 12000.00, 2280.00, 14280.00, 'TND', 'Infrastructure serveurs clinique', 7),
(3, 9, 'FACT-2026-0002', 'pending', '2026-05-20', '2026-06-20', NULL, 8500.00, 1615.00, 10115.00, 'TND', 'Plateforme e-learning école', 7);

-- ============================================================
-- MODULE FACTURATION - LIGNES DE FACTURES
-- ============================================================
INSERT INTO `invoice_items` (`invoice_id`, `product_id`, `description`, `quantity`, `unit_price`, `tax_rate`, `subtotal`, `total`) VALUES
-- FACT-2026-0001 (Tech Tunisie -> Banque Zitouna)
(1, 2, 'Site E-commerce complet avec catalogue produits', 1, 8000.00, 19.00, 8000.00, 9520.00),
-- FACT-2026-0002
(2, 4, 'Maintenance et mise à jour janvier 2026', 1, 500.00, 19.00, 500.00, 595.00),
-- FACT-2026-0003 (Tech Tunisie -> Hotel Royal Beach - acompte)
(3, 1, 'Site vitrine 5 pages - Acompte 50%', 1, 2500.00, 19.00, 2500.00, 2975.00),
-- FACT-2026-0004 (solde)
(4, 1, 'Site vitrine 5 pages - Solde 50%', 1, 2500.00, 19.00, 2500.00, 2975.00),
-- FACT-2026-0005
(5, 5, 'Logo + charte graphique complète', 1, 1200.00, 19.00, 1200.00, 1428.00),
-- FACT-2026-0006
(6, 6, 'Campagne Google Ads Mai 2026', 1, 3000.00, 19.00, 3000.00, 3570.00),
-- FACT-2026-0007
(7, 7, 'Gestion Facebook, Instagram, LinkedIn - Mai 2026', 1, 1500.00, 19.00, 1500.00, 1785.00),
-- FACT-2026-0008
(8, 8, 'Hébergement premium - Année 2026-2027', 1, 600.00, 19.00, 600.00, 714.00),
-- FACT-2026-0009
(9, 3, 'Application mobile iOS/Android - Devis', 1, 15000.00, 19.00, 15000.00, 17850.00),
-- FACT-2026-0010
(10, 10, 'Certificat SSL Let''s Encrypt - Renouvellement annuel', 1, 200.00, 19.00, 200.00, 238.00),

-- DigiMarket
(11, NULL, 'Site e-commerce avec système de réservation', 1, 3500.00, 19.00, 3500.00, 4165.00),
(12, NULL, 'Gestion réseaux sociaux Mai 2026', 1, 1500.00, 19.00, 1500.00, 1785.00),

-- Global Services
(13, NULL, 'Infrastructure serveurs et déploiement réseau', 1, 12000.00, 19.00, 12000.00, 14280.00),
(14, NULL, 'Plateforme e-learning Moodle personnalisée', 1, 8500.00, 19.00, 8500.00, 10115.00);

-- ============================================================
-- MODULE FACTURATION - PAIEMENTS
-- ============================================================
INSERT INTO `payments` (`company_id`, `invoice_id`, `amount`, `payment_date`, `payment_method`, `reference`, `notes`, `created_by`) VALUES
(1, 1, 9520.00, '2026-01-28', 'bank_transfer', 'VIREMENT-2026-001', 'Virement bancaire reçu', 1),
(1, 2, 595.00, '2026-02-20', 'bank_transfer', 'VIREMENT-2026-015', 'Virement mensuel', 1),
(1, 3, 2975.00, '2026-03-25', 'check', 'CHEQUE-2026-042', 'Chèque bancaire', 1),
(1, 4, 2975.00, '2026-04-15', 'bank_transfer', 'VIREMENT-2026-031', 'Virement solde', 1),
(1, 5, 1428.00, '2026-05-01', 'credit_card', 'CB-2026-058', 'Paiement par carte', 1),
(1, 6, 3570.00, '2026-05-20', 'bank_transfer', 'VIREMENT-2026-044', 'Virement campagne Google', 1),
(2, 11, 4165.00, '2026-04-20', 'bank_transfer', 'VIREMENT-2026-022', 'Paiement site restaurant', 4),
(3, 13, 14280.00, '2026-04-30', 'bank_transfer', 'VIREMENT-2026-038', 'Infrastructure clinique', 7);

-- ============================================================
-- MODULE CRM - CONTACTS
-- ============================================================
INSERT INTO `contacts` (`company_id`, `client_id`, `firstname`, `lastname`, `email`, `phone`, `position`, `is_primary`, `notes`) VALUES
(1, 1, 'Mohamed', 'Ben Youssef', 'mohamed.by@banquezitouna.tn', '+216 71 555 112', 'Directeur IT', 1, 'Contact principal pour les projets digitaux'),
(1, 1, 'Noura', 'Khemiri', 'noura.k@banquezitouna.tn', '+216 71 555 113', 'Chef de projet', 0, 'Suivi opérationnel'),
(1, 2, 'Amine', 'Gharbi', 'amine@royalbeach.tn', '+216 72 333 445', 'Directeur Marketing', 1, 'Décideur pour le site web'),
(1, 4, 'Riadh', 'Ben Amor', 'riadh@pharmaciecentrale.tn', '+216 73 222 112', 'Gérant', 1, 'Client prioritaire'),
(3, 8, 'Dr. Faten', 'Mansour', 'f.mansour@clinique-ibnsina.tn', '+216 71 888 998', 'Directrice Médicale', 1, 'Décideuse pour le projet IT');

-- ============================================================
-- MODULE CRM - OPPORTUNITÉS (DEALS)
-- ============================================================
INSERT INTO `deals` (`company_id`, `client_id`, `contact_id`, `title`, `value`, `stage`, `probability`, `expected_close_date`, `assigned_to`, `notes`) VALUES
(1, 2, 3, 'Refonte site Hôtel Royal Beach', 5500.00, 'negotiation', 70, '2026-07-15', 1, 'Client intéressé par une refonte complète avec système de réservation'),
(1, 5, NULL, 'Application mobile Salma Bouzid', 15000.00, 'proposal', 50, '2026-08-01', 2, 'Devis envoyé, en attente de validation'),
(1, 1, 1, 'Maintenance annuelle Banque Zitouna', 12000.00, 'negotiation', 80, '2026-06-30', 1, 'Contrat de maintenance annuel pour tous les sites'),
(1, 4, 4, 'Site e-commerce Pharmacie Centrale', 8500.00, 'qualified', 30, '2026-09-01', 2, 'Première réunion faite, besoin d''un devis détaillé'),
(1, 3, NULL, 'Pack Marketing Digital Fathi Mejri', 4500.00, 'lead', 15, '2026-10-01', 3, 'Contact via site web, à relancer'),
(2, 6, NULL, 'Application livraison Restaurant Le Pacha', 12000.00, 'qualified', 40, '2026-08-15', 4, 'Projet de application de livraison à domicile'),
(3, 8, 5, 'Dossier médical électronique', 25000.00, 'proposal', 60, '2026-07-30', 7, 'Solution DME complète pour la clinique'),
(3, 9, NULL, 'Plateforme LMS École Polytechnique', 18000.00, 'won', 100, '2026-06-01', 7, 'Projet gagné - Déploiement en cours');

-- ============================================================
-- MODULE CRM - ACTIVITÉS
-- ============================================================
INSERT INTO `activities` (`company_id`, `deal_id`, `client_id`, `type`, `subject`, `description`, `due_date`, `completed`, `assigned_to`, `created_by`) VALUES
(1, 1, 2, 'meeting', 'Réunion présentation refonte', 'Présentation de la maquette du nouveau site', '2026-06-20 10:00:00', 1, 1, 1),
(1, 1, 2, 'email', 'Envoi devis site Royal Beach', 'Devis envoyé avec détails des prestations', '2026-06-18 14:00:00', 1, 1, 1),
(1, 3, 1, 'call', 'Appel suivi maintenance Banque', 'Relance pour le contrat de maintenance annuel', '2026-06-22 11:00:00', 1, 1, 1),
(1, 2, 5, 'email', 'Relance devis application', 'Relance client pour validation du devis', '2026-06-25 09:00:00', 0, 2, 1),
(1, 4, 4, 'task', 'Préparer devis Pharmacie Centrale', 'Créer un devis détaillé pour le site e-commerce', '2026-06-28 17:00:00', 0, 2, 1),
(1, 5, 3, 'note', 'Contact intéressé par nos services', 'Fathi Mejri a rempli le formulaire de contact', '2026-06-15 16:30:00', 1, 3, 3);

-- ============================================================
-- MODULE RH - DÉPARTEMENTS
-- ============================================================
INSERT INTO `departments` (`company_id`, `name`, `description`, `manager_id`) VALUES
(1, 'Direction', 'Direction générale et administration', NULL),
(1, 'Développement', 'Développement web et mobile', 2),
(1, 'Marketing & Design', 'Marketing digital et design graphique', 3),
(2, 'Direction', 'Direction générale', NULL),
(2, 'Création', 'Design et développement créatif', 5),
(3, 'Direction', 'Direction générale', NULL),
(3, 'Technique', 'Services techniques et infrastructure', 7),
(3, 'Commercial', 'Vente et relation client', 8);

-- ============================================================
-- MODULE RH - EMPLOYÉS
-- ============================================================
INSERT INTO `employees` (`company_id`, `user_id`, `department_id`, `employee_code`, `firstname`, `lastname`, `email`, `phone`, `position`, `hire_date`, `salary`, `salary_type`, `contract_type`) VALUES
-- Tech Tunisie
(1, 1, 1, 'EMP-001', 'Ahmed', 'Ben Ali', 'ahmed@techtunisie.tn', '+216 20 111 111', 'Directeur Général', '2024-01-15', 8000.00, 'monthly', 'cdi'),
(1, 2, 2, 'EMP-002', 'Sami', 'Trabelsi', 'sami@techtunisie.tn', '+216 20 111 112', 'Chef de Projet Senior', '2024-03-01', 4500.00, 'monthly', 'cdi'),
(1, 3, 3, 'EMP-003', 'Leila', 'Mzali', 'leila@techtunisie.tn', '+216 20 111 113', 'Designer UX/UI', '2024-06-01', 3500.00, 'monthly', 'cdi'),
(1, NULL, 2, 'EMP-004', 'Khaled', 'Ben Salem', 'khaled@techtunisie.tn', '+216 20 111 114', 'Développeur Full Stack', '2025-01-10', 4000.00, 'monthly', 'cdi'),
(1, NULL, 3, 'EMP-005', 'Amira', 'Chaouch', 'amira@techtunisie.tn', '+216 20 111 115', 'Community Manager', '2025-03-15', 2500.00, 'monthly', 'cdd'),

-- DigiMarket
(2, 4, 4, 'EMP-001', 'Karim', 'Jemli', 'karim@digimarket.tn', '+216 50 222 221', 'Directeur', '2025-01-01', 6000.00, 'monthly', 'cdi'),
(2, 5, 5, 'EMP-002', 'Nadia', 'Fakhfakh', 'nadia@digimarket.tn', '+216 50 222 222', 'Graphiste Senior', '2025-02-01', 3000.00, 'monthly', 'cdi'),
(2, NULL, 5, 'EMP-003', 'Oussema', 'Ben Hamza', 'oussema@digimarket.tn', '+216 50 222 223', 'Développeur Web', '2025-04-01', 3200.00, 'monthly', 'cdi'),

-- Global Services
(3, 6, 6, 'EMP-001', 'Mohamed', 'Gharbi', 'mohamed@globalservices.tn', '+216 98 333 331', 'CEO', '2024-06-01', 12000.00, 'monthly', 'cdi'),
(3, 7, 8, 'EMP-002', 'Ines', 'Mabrouk', 'ines@globalservices.tn', '+216 98 333 332', 'Directrice Commerciale', '2024-06-01', 8500.00, 'monthly', 'cdi'),
(3, NULL, 7, 'EMP-003', 'Walid', 'Haddad', 'walid@globalservices.tn', '+216 98 333 333', 'Architecte Solutions', '2024-09-01', 7000.00, 'monthly', 'cdi'),
(3, NULL, 7, 'EMP-004', 'Sana', 'Kacem', 'sana@globalservices.tn', '+216 98 333 334', 'Ingénieur Réseau', '2025-01-15', 5500.00, 'monthly', 'cdi');

-- ============================================================
-- MODULE RH - PRÉSENCES (Juillet 2026 - 5 derniers jours ouvrés)
-- ============================================================
INSERT INTO `attendance` (`company_id`, `employee_id`, `date`, `check_in`, `check_out`, `status`) VALUES
(1, 1, '2026-06-17', '08:15:00', '17:30:00', 'present'),
(1, 1, '2026-06-18', '08:00:00', '17:00:00', 'present'),
(1, 1, '2026-06-19', '08:30:00', '17:15:00', 'present'),
(1, 1, '2026-06-22', '09:00:00', '18:00:00', 'present'),
(1, 1, '2026-06-23', '08:10:00', NULL, 'present'),

(1, 2, '2026-06-17', '08:30:00', '18:00:00', 'present'),
(1, 2, '2026-06-18', '08:15:00', '17:45:00', 'present'),
(1, 2, '2026-06-19', '09:15:00', '17:30:00', 'late'),
(1, 2, '2026-06-22', '08:00:00', '17:30:00', 'present'),
(1, 2, '2026-06-23', '08:20:00', NULL, 'present'),

(1, 3, '2026-06-17', '09:00:00', '17:00:00', 'present'),
(1, 3, '2026-06-18', '08:45:00', '16:30:00', 'present'),
(1, 3, '2026-06-19', '08:30:00', '16:00:00', 'half_day'),
(1, 3, '2026-06-22', '08:00:00', '17:00:00', 'present'),
(1, 3, '2026-06-23', '08:15:00', NULL, 'present'),

(1, 4, '2026-06-17', '09:00:00', '18:00:00', 'present'),
(1, 4, '2026-06-18', '08:30:00', '17:30:00', 'present'),
(1, 4, '2026-06-19', '08:00:00', '17:00:00', 'present'),
(1, 4, '2026-06-22', '09:00:00', '17:30:00', 'present'),
(1, 4, '2026-06-23', '08:00:00', NULL, 'present'),

(1, 5, '2026-06-17', '09:15:00', '17:00:00', 'present'),
(1, 5, '2026-06-18', '09:00:00', '16:45:00', 'present'),
(1, 5, '2026-06-19', NULL, NULL, 'absent'),
(1, 5, '2026-06-22', '09:00:00', '17:00:00', 'present'),
(1, 5, '2026-06-23', '08:45:00', NULL, 'present'),

(2, 6, '2026-06-17', '08:00:00', '17:00:00', 'present'),
(2, 6, '2026-06-18', '08:15:00', '17:15:00', 'present'),
(2, 6, '2026-06-19', '08:00:00', '16:00:00', 'present'),
(2, 6, '2026-06-22', '08:30:00', '17:30:00', 'present'),
(2, 6, '2026-06-23', '08:00:00', NULL, 'present'),

(2, 7, '2026-06-17', '09:00:00', '17:30:00', 'present'),
(2, 7, '2026-06-18', '08:45:00', '18:00:00', 'present'),
(2, 7, '2026-06-19', NULL, NULL, 'leave'),
(2, 7, '2026-06-22', NULL, NULL, 'leave'),
(2, 7, '2026-06-23', NULL, NULL, 'leave'),

(3, 9, '2026-06-17', '07:30:00', '17:00:00', 'present'),
(3, 9, '2026-06-18', '07:45:00', '16:30:00', 'present'),
(3, 9, '2026-06-19', '08:00:00', '17:00:00', 'present'),
(3, 9, '2026-06-22', '08:00:00', '17:30:00', 'present'),
(3, 9, '2026-06-23', '07:30:00', NULL, 'present'),

(3, 10, '2026-06-17', '08:00:00', '17:30:00', 'present'),
(3, 10, '2026-06-18', '08:30:00', '18:00:00', 'present'),
(3, 10, '2026-06-19', '09:00:00', '17:30:00', 'present'),
(3, 10, '2026-06-22', '08:15:00', '17:00:00', 'present'),
(3, 10, '2026-06-23', '08:00:00', NULL, 'present'),

(3, 11, '2026-06-17', '08:00:00', '18:00:00', 'present'),
(3, 11, '2026-06-18', '08:00:00', '17:00:00', 'present'),
(3, 11, '2026-06-19', '08:30:00', '17:30:00', 'present'),
(3, 11, '2026-06-22', '08:00:00', '18:00:00', 'present'),
(3, 11, '2026-06-23', '08:00:00', NULL, 'present'),

(3, 12, '2026-06-17', '08:30:00', '17:00:00', 'present'),
(3, 12, '2026-06-18', '08:00:00', '16:30:00', 'present'),
(3, 12, '2026-06-19', '08:15:00', '17:00:00', 'present'),
(3, 12, '2026-06-22', '09:00:00', '17:00:00', 'present'),
(3, 12, '2026-06-23', '08:30:00', NULL, 'present');

-- ============================================================
-- MODULE RH - DEMANDES DE CONGÉS
-- ============================================================
INSERT INTO `leaves` (`company_id`, `employee_id`, `type`, `start_date`, `end_date`, `reason`, `status`, `approved_by`) VALUES
(1, 3, 'annual', '2026-07-01', '2026-07-05', 'Congés annuels - Vacances d''été', 'pending', NULL),
(1, 5, 'sick', '2026-06-19', '2026-06-19', 'Malaise - Arrêt maladie', 'approved', 1),
(1, 4, 'annual', '2026-06-22', '2026-06-23', 'Congés personnels', 'approved', 1),
(2, 8, 'annual', '2026-06-19', '2026-06-23', 'Vacances annuelles', 'approved', 4),
(2, 7, 'annual', '2026-07-10', '2026-07-14', 'Congés d''été', 'pending', NULL),
(3, 10, 'maternity', '2026-08-01', '2026-09-15', 'Congé maternité', 'pending', NULL),
(3, 11, 'annual', '2026-06-17', '2026-06-18', 'Congés payés', 'approved', 7);

-- ============================================================
-- MODULE RH - PAIE (Juin 2026)
-- ============================================================
INSERT INTO `payroll` (`company_id`, `employee_id`, `period_start`, `period_end`, `base_salary`, `bonuses`, `deductions`, `overtime`, `tax`, `social_security`, `net_salary`, `status`) VALUES
-- Tech Tunisie (company_id=1)
(1, 1, '2026-06-01', '2026-06-30', 8000.00, 500.00, 0, 0, 1530.00, 680.00, 6290.00, 'calculated'),
(1, 2, '2026-06-01', '2026-06-30', 4500.00, 0, 0, 200.00, 940.00, 382.50, 3377.50, 'paid'),
(1, 3, '2026-06-01', '2026-06-30', 3500.00, 200.00, 0, 0, 740.00, 297.50, 2662.50, 'calculated'),
(1, 4, '2026-06-01', '2026-06-30', 4000.00, 0, 150.00, 300.00, 830.00, 340.00, 2980.00, 'draft'),
(1, 5, '2026-06-01', '2026-06-30', 2500.00, 0, 0, 0, 500.00, 212.50, 1787.50, 'draft'),

-- DigiMarket
(2, 6, '2026-06-01', '2026-06-30', 6000.00, 0, 0, 0, 1200.00, 510.00, 4290.00, 'paid'),
(2, 7, '2026-06-01', '2026-06-30', 3000.00, 0, 0, 0, 600.00, 255.00, 2145.00, 'calculated'),
(2, 8, '2026-06-01', '2026-06-30', 3200.00, 100.00, 0, 0, 660.00, 272.00, 2368.00, 'draft'),

-- Global Services
(3, 9, '2026-06-01', '2026-06-30', 12000.00, 1000.00, 0, 0, 2600.00, 1020.00, 9380.00, 'paid'),
(3, 10, '2026-06-01', '2026-06-30', 8500.00, 500.00, 200.00, 0, 1760.00, 722.50, 6317.50, 'calculated'),
(3, 11, '2026-06-01', '2026-06-30', 7000.00, 0, 0, 500.00, 1500.00, 595.00, 5405.00, 'draft'),
(3, 12, '2026-06-01', '2026-06-30', 5500.00, 0, 0, 0, 1100.00, 467.50, 3932.50, 'draft');
