<?php
// Direct test: login, get token, call API, dump hex
$ch = curl_init('http://localhost/api/auth/login');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
curl_setopt($ch, CURLOPT_POSTFIELDS, '{"email":"ahmed@techtunisie.tn","password":"password123"}');
$r = curl_exec($ch);
curl_close($ch);

$d = json_decode($r, true);
$token = $d['data']['token'] ?? 'NO_TOKEN';

$ch = curl_init('http://localhost/api/products/20');
curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer $token"]);
$r = curl_exec($ch);
curl_close($ch);

echo "API Response Hex: " . bin2hex($r) . "\n";

$d = json_decode($r, true);
if ($d && isset($d['data'])) {
    $name = $d['data']['name'];
    echo "Name: $name\n";
    echo "Name Hex: " . bin2hex($name) . "\n";
}
