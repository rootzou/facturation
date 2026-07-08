<?php
$host = 'mysql';
$user = 'saas_user';
$pass = 'saas_password';
$db = 'saas_facturation';

$m = new mysqli($host, $user, $pass, $db);
echo "Default charset: " . $m->character_set_name() . "\n";

$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->fetch_assoc();
echo "Product 20 with default charset:\n";
echo "  Name: {$row['name']}\n";
echo "  Raw hex: " . bin2hex($row['name']) . "\n";
echo "  DB HEX: {$row['HEX(name)']}\n";

$m->set_charset('utf8mb4');
echo "\nAfter set_charset(utf8mb4): " . $m->character_set_name() . "\n";
$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->fetch_assoc();
echo "  Name: {$row['name']}\n";
echo "  Raw hex: " . bin2hex($row['name']) . "\n";
echo "  DB HEX: {$row['HEX(name)']}\n";

// Also test what happens when we connect directly with utf8mb4 from the start
$m2 = new mysqli($host, $user, $pass, $db);
$m2->set_charset('utf8mb4');
echo "\nFresh conn with set_charset immediately:\n";
$r = $m2->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->fetch_assoc();
echo "  Raw hex: " . bin2hex($row['name']) . "\n";

// Try WITH INIT COMMAND
$m3 = new mysqli();
$m3->options(MYSQLI_INIT_COMMAND, "SET NAMES utf8mb4 COLLATE utf8mb4_unicode_ci");
$m3->real_connect($host, $user, $pass, $db);
echo "\nWith INIT COMMAND (SET NAMES):\n";
$r = $m3->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->fetch_assoc();
echo "  Raw hex: " . bin2hex($row['name']) . "\n";
