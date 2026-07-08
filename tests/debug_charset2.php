<?php
// Debug the actual CI3 charset issue
// We need to trace how CI3 connects and sets charset

$host = 'mysql';
$user = 'saas_user';
$pass = 'saas_password';
$db = 'saas_facturation';

// Method 1: Raw mysqli without charset
$m1 = new mysqli($host, $user, $pass, $db);
$r1 = $m1->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row1 = $r1->fetch_assoc();
echo "M1 (no charset):\n";
echo "  Name: {$row1['name']}\n";
echo "  MySQL hex: {$row1['HEX(name)']}\n";
echo "  PHP bytes: " . bin2hex($row1['name']) . "\n";
echo "  PHP charset: " . $m1->get_charset()->charset . "\n";

// Method 2: Raw mysqli with set_charset
$m2 = new mysqli($host, $user, $pass, $db);
$m2->set_charset('utf8mb4');
$r2 = $m2->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row2 = $r2->fetch_assoc();
echo "M2 (set_charset utf8mb4):\n";
echo "  Name: {$row2['name']}\n";
echo "  MySQL hex: {$row2['HEX(name)']}\n";
echo "  PHP bytes: " . bin2hex($row2['name']) . "\n";
echo "  PHP charset: " . $m2->get_charset()->charset . "\n";

// Method 3: Raw mysqli with SET NAMES
$m3 = new mysqli($host, $user, $pass, $db);
$m3->query("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");
$r3 = $m3->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row3 = $r3->fetch_assoc();
echo "M3 (SET NAMES utf8mb4):\n";
echo "  Name: {$row3['name']}\n";
echo "  MySQL hex: {$row3['HEX(name)']}\n";
echo "  PHP bytes: " . bin2hex($row3['name']) . "\n";
echo "  PHP charset: " . $m3->get_charset()->charset . "\n";

// Method 4: Use the same connection for multiple operations
$m4 = new mysqli($host, $user, $pass, $db);
$m4->set_charset('utf8mb4');
$r4a = $m4->query("SHOW VARIABLES LIKE 'character_set%'");
while ($row = $r4a->fetch_assoc()) {
    echo "M4 var: {$row['Variable_name']} = {$row['Value']}\n";
}
