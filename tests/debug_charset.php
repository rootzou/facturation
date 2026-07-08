<?php
// Debug charset from within a CI3 endpoint context
// We'll check if the charset is actually set
$ch = curl_init('http://localhost/api/health');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
echo "Health: $response\n";

// Try the raw PHP approach within the container
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
echo "Default charset: " . $m->get_charset()->charset . "\n";

$m->set_charset('utf8mb4');
echo "After set_charset: " . $m->get_charset()->charset . "\n";

$r = $m->query("SHOW VARIABLES LIKE 'character_set%'");
while ($row = $r->fetch_assoc()) {
    echo "  {$row['Variable_name']} = {$row['Value']}\n";
}

$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id = 20");
$row = $r->fetch_assoc();
echo "\nProduct 20:\n";
echo "  Name: {$row['name']}\n";
echo "  Hex: {$row['HEX(name)']}\n";
echo "  Bytes: " . bin2hex($row['name']) . "\n";
