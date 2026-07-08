<?php
// Verify CI3 charset from within the app
define('BASEPATH', __DIR__);
// Just test the Products endpoint directly
$ch = curl_init('http://localhost/api/products?limit=100');
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
$response = curl_exec($ch);
$data = json_decode($response, true);
$product = $data['data']['data'][0];
echo "Product name: " . $product['name'] . "\n";
echo "Hex: " . bin2hex($product['name']) . "\n";
