<?php
// Test CI3 database charset
define('BASEPATH', 1);
require_once 'system/core/Common.php';

// Simulate CI3 database config
$params = array(
    'hostname' => 'mysql',
    'username' => 'saas_user',
    'password' => 'saas_password',
    'database' => 'saas_facturation',
    'dbdriver' => 'mysqli',
    'char_set' => 'utf8mb4',
    'dbcollat' => 'utf8mb4_unicode_ci',
    'db_debug' => false,
    'pconnect' => false,
);

// Load CI3 database
require_once 'system/database/DB.php';
require_once 'system/database/DB_driver.php';
require_once 'system/database/DB_query_builder.php';
require_once 'system/database/drivers/mysqli/mysqli_driver.php';
require_once 'system/database/drivers/mysqli/mysqli_forge.php';
require_once 'system/database/drivers/mysqli/mysqli_result.php';
require_once 'system/database/drivers/mysqli/mysqli_utility.php';

$db = new CI_DB_mysqli_driver($params);
$db->initialize();

// Check charset
$result = $db->query("SHOW VARIABLES LIKE 'character_set%'");
foreach ($result->result() as $row) {
    echo $row->Variable_name . ' = ' . $row->Value . "\n";
}

// Read a product with special chars
$result = $db->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $result->row();
echo "\nProduct 20: " . $row->name . "\n";
echo "Hex: " . $row->{'HEX(name)'} . "\n";

// Also test with raw PHP
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row2 = $r->fetch_assoc();
echo "\nRaw mysqli (no charset set): " . $row2['name'] . "\n";
echo "Hex: " . $row2['HEX(name)'] . "\n";

$m->set_charset('utf8mb4');
$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row3 = $r->fetch_assoc();
echo "\nRaw mysqli (utf8mb4): " . $row3['name'] . "\n";
echo "Hex: " . $row3['HEX(name)'] . "\n";
