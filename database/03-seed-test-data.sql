USE `saas_facturation`;

-- ============================================================
-- ENTREPRISES DE TEST
-- ============================================================
INSERT INTO `companies` (`uuid`, `name`, `slug`, `email`, `phone`, `address`, `currency`, `active`) VALUES
('12cce254-87cb-449d-a7c2-1f2a867547fc', 'Tech Tunisie SARL', 'tech-tunisie', 'contact@techtunisie.tn', '+216 71 123 456', '12 Rue de la Liberté, Tunis', 'TND', 1),
('da5f1425-398e-4504-b35d-59d42a921b5b', 'DigiMarket Agency', 'digimarket', 'info@digimarket.tn', '+216 52 987 654', '45 Avenue Habib Bourguiba, Sfax', 'TND', 1),
('6ab226a8-d920-443f-bf4e-80410283f37c', 'Global Services Plus', 'global-services', 'contact@globalservices.tn', '+216 98 456 789', '78 Rue de la Paix, Sousse', 'TND', 1);

-- ============================================================
-- ABONNEMENTS
-- ============================================================
-- Tech Tunisie: Plan Pro (id=3)
INSERT INTO `subscriptions` (`company_id`, `plan_id`, `status`, `billing_cycle`, `starts_at`, `ends_at`) VALUES
(1, 3, 'active', 'monthly', '2026-01-01 00:00:00', '2027-01-01 00:00:00');

-- DigiMarket: Plan Starter (id=2)
INSERT INTO `subscriptions` (`company_id`, `plan_id`, `status`, `billing_cycle`, `starts_at`, `ends_at`) VALUES
(2, 2, 'active', 'yearly', '2026-03-15 00:00:00', '2027-03-15 00:00:00');

-- Global Services: Plan Enterprise (id=4)
INSERT INTO `subscriptions` (`company_id`, `plan_id`, `status`, `billing_cycle`, `starts_at`, `ends_at`) VALUES
(3, 4, 'active', 'monthly', '2026-05-01 00:00:00', '2027-05-01 00:00:00');

-- ============================================================
-- MODULES ACTIVÉS PAR ENTREPRISE
-- ============================================================
-- Tech Tunisie (Pro): invoices, crm, hr
INSERT INTO `company_modules` (`company_id`, `module_code`, `enabled`) VALUES
(1, 'invoices', 1), (1, 'crm', 1), (1, 'hr', 1);

-- DigiMarket (Starter): invoices, crm
INSERT INTO `company_modules` (`company_id`, `module_code`, `enabled`) VALUES
(2, 'invoices', 1), (2, 'crm', 1);

-- Global Services (Enterprise): invoices, crm, hr
INSERT INTO `company_modules` (`company_id`, `module_code`, `enabled`) VALUES
(3, 'invoices', 1), (3, 'crm', 1), (3, 'hr', 1);

-- ============================================================
-- UTILISATEURS
-- ============================================================
-- Tous les mots de passe sont: password123 (bcrypt hash)

-- Tech Tunisie (company_id=1)
INSERT INTO `users` (`company_id`, `uuid`, `firstname`, `lastname`, `email`, `password`, `role`, `phone`, `active`) VALUES
(1, 'ebf65aa0-2044-4977-aede-0000cab11ce3', 'Ahmed', 'Ben Ali', 'ahmed@techtunisie.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'admin', '+216 20 111 111', 1),
(1, 'cd210bb6-4fc3-4c06-9aac-f4ab86a43457', 'Sami', 'Trabelsi', 'sami@techtunisie.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'manager', '+216 20 111 112', 1),
(1, '3871e570-5d96-4800-964e-2d0b7445ab88', 'Leila', 'Mzali', 'leila@techtunisie.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'employee', '+216 20 111 113', 1);

-- DigiMarket (company_id=2)
INSERT INTO `users` (`company_id`, `uuid`, `firstname`, `lastname`, `email`, `password`, `role`, `phone`, `active`) VALUES
(2, 'b47c701e-4dd7-40f1-9368-dcd4dc4a0ce8', 'Karim', 'Jemli', 'karim@digimarket.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'admin', '+216 50 222 221', 1),
(2, '4da93cb9-4050-4349-903f-21035a7caa9f', 'Nadia', 'Fakhfakh', 'nadia@digimarket.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'employee', '+216 50 222 222', 1);

-- Global Services (company_id=3)
INSERT INTO `users` (`company_id`, `uuid`, `firstname`, `lastname`, `email`, `password`, `role`, `phone`, `active`) VALUES
(3, 'c5648ba0-6595-4339-8060-f54c5e20c65e', 'Mohamed', 'Gharbi', 'mohamed@globalservices.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'super_admin', '+216 98 333 331', 1),
(3, '81040baf-9a8d-46f4-8153-d7120f60dbe9', 'Ines', 'Mabrouk', 'ines@globalservices.tn', '$2y$10$O8TyjboKagqVXavVxfnFw.HfCqHhZv14zVlHrU8hL5OJ9ggsz5y9S', 'admin', '+216 98 333 332', 1);
