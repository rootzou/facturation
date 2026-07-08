<?php
// Run this inside the container to test CI3's actual charset behavior
require_once '/var/www/html/system/database/DB.php';
require_once '/var/www/html/system/database/DB_driver.php';
require_once '/var/www/html/system/database/DB_query_builder.php';
require_once '/var/www/html/system/database/drivers/mysqli/mysqli_driver.php';
require_once '/var/www/html/system/database/drivers/mysqli/mysqli_forge.php';
require_once '/var/www/html/system/database/drivers/mysqli/mysqli_result.php';
require_once '/var/www/html/system/database/drivers/mysqli/mysqli_utility.php';

$params = array(
    'hostname' => 'mysql',
    'username' => 'saas_user',
    'password' => 'saas_password',
    'database' => 'saas_facturation',
    'dbdriver' => 'mysqli',
    'char_set' => 'utf8mb4',
    'dbcollat' => 'utf8mb4_unicode_ci',
    'db_debug' => true,
    'pconnect' => false,
    'stricton' => false,
);

$db = new CI_DB_mysqli_driver($params);
$db->initialize();

echo "DB char_set: " . $db->char_set . "\n";

// Check actual MySQL charset variables  
$r = $db->query("SHOW VARIABLES LIKE 'character_set%'");
echo "MySQL charset variables:\n";
foreach ($r->result() as $row) {
    echo "  {$row->Variable_name} = {$row->Value}\n";
}

// Check product data
$r = $db->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->row();
echo "\nProduct 20:\n";
echo "  Name: {$row->name}\n";
echo "  Hex from MySQL: {$row->{'HEX(name)'}}\n";
echo "  PHP bytes: " . bin2hex($row->name) . "\n";

// Reset and try SET NAMES directly
$db->query("SET NAMES 'utf8mb4' COLLATE 'utf8mb4_unicode_ci'");
$r = $db->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->row();
echo "\nAfter SET NAMES:\n";
echo "  Name: {$row->name}\n";
echo "  PHP bytes: " . bin2hex($row->name) . "\n";
