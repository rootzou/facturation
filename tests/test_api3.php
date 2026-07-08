<?php
$opts = ['http' => ['method' => 'POST', 'header' => 'Content-Type: application/json', 'content' => '{"email":"ahmed@techtunisie.tn","password":"password123"}']];
$r = file_get_contents('http://localhost/api/auth/login', false, stream_context_create($opts));
$d = json_decode($r, true);
$token = $d['data']['token'] ?? null;

echo "Token: " . substr($token ?? 'NONE', 0, 16) . "...\n\n";

$opts2 = ['http' => ['method' => 'GET', 'header' => "Authorization: Bearer $token"]];
$r2 = file_get_contents('http://localhost/api/products/20', false, stream_context_create($opts2));
$d2 = json_decode($r2, true);

echo "Product 20 API response:\n";
echo json_encode($d2, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE) . "\n\n";

// Check hex of name
if ($d2 && isset($d2['data']['name'])) {
    echo "Name hex: " . bin2hex($d2['data']['name']) . "\n";
    echo "Name bytes: ";
    foreach (str_split($d2['data']['name']) as $c) {
        printf("%02X ", ord($c));
    }
    echo "\n";
}

// Also test list
$r3 = file_get_contents('http://localhost/api/products?limit=5', false, stream_context_create($opts2));
$d3 = json_decode($r3, true);
echo "\nFirst 5 products:\n";
foreach ($d3['data'] ?? [] as $p) {
    printf("  id=%d name=%s\n", $p['id'], $p['name']);
    printf("       hex=%s\n", bin2hex($p['name']));
}
