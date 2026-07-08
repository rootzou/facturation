<?php
// Test the full product list through Vite proxy
$opts = ['http' => ['method' => 'POST', 'header' => 'Content-Type: application/json', 'content' => '{"email":"ahmed@techtunisie.tn","password":"password123"}']];
$r = file_get_contents('http://localhost/api/auth/login', false, stream_context_create($opts));
$d = json_decode($r, true);
echo "Login response keys: " . implode(', ', array_keys($d)) . "\n";
echo "Data keys: " . implode(', ', array_keys($d['data'])) . "\n\n";

// Test product list
$token = $d['data']['token'];
$opts2 = ['http' => ['method' => 'GET', 'header' => "Authorization: Bearer $token"]];
$r2 = file_get_contents('http://localhost/api/products?limit=100', false, stream_context_create($opts2));
$d2 = json_decode($r2, true);

echo "Products response keys: " . implode(', ', array_keys($d2)) . "\n";
echo "Data keys: " . implode(', ', array_keys($d2['data'])) . "\n";
echo "Total products: " . ($d2['data']['total'] ?? 'unknown') . "\n";
echo "Is data array? " . (is_array($d2['data']['data']) ? 'yes' : 'no') . "\n";
echo "Count: " . count($d2['data']['data']) . "\n";
if (count($d2['data']['data']) > 0) {
    echo "First: " . $d2['data']['data'][0]['name'] . "\n";
}
