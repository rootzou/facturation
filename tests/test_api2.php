<?php
$opts = ['http' => ['method' => 'POST', 'header' => 'Content-Type: application/json', 'content' => '{"email":"ahmed@techtunisie.tn","password":"password123"}']];
$r = file_get_contents('http://localhost/api/auth/login', false, stream_context_create($opts));
echo "Login: $r\n\n";
$d = json_decode($r, true);
if (isset($d['data']['token'])) {
    $token = $d['data']['token'];
    $opts2 = ['http' => ['method' => 'GET', 'header' => "Authorization: Bearer $token"]];
    $r2 = file_get_contents('http://localhost/api/products/20', false, stream_context_create($opts2));
    echo "Product 20 API: $r2\n\n";
    $d2 = json_decode($r2, true);
    if (isset($d2['data'])) {
        echo "Name hex: " . bin2hex($d2['data']['name']) . "\n";
    }
}
