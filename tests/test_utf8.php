<?php
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
$m->set_charset('utf8mb4');

// Insert a test product with special chars
$name = "Test Éléphant Câble Démo";
$stmt = $m->prepare("INSERT INTO products (company_id, name, unit_price, type) VALUES (1, ?, 100, 'service')");
$stmt->bind_param('s', $name);
$stmt->execute();
$id = $m->insert_id;
echo "Inserted ID: $id\n";

// Read it back
$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id = $id");
$row = $r->fetch_assoc();
echo "Name: " . $row['name'] . "\n";
echo "Hex: " . $row['HEX(name)'] . "\n";

// Clean up
$m->query("DELETE FROM products WHERE id = $id");
