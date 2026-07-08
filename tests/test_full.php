<?php
// Login and get token + cookie
$opts = [
    'http' => [
        'method' => 'POST',
        'header' => 'Content-Type: application/json',
        'content' => '{"email":"ahmed@techtunisie.tn","password":"password123"}'
    ]
];
$ctx = stream_context_create($opts);
$r = file_get_contents('http://localhost/api/auth/login', false, $ctx);

// Get response headers (for cookie)
$token = json_decode($r, true)['data']['token'];

echo "Token: " . substr($token, 0, 20) . "...\n";

// Now call products list - we need cookies. Use curl via shell
$cmd = "curl -s -c /tmp/ck.txt http://localhost/api/auth/login "
     . "-H 'Content-Type: application/json' "
     . "-d '{\"email\":\"ahmed@techtunisie.tn\",\"password\":\"password123\"}' > /dev/null 2>&1; "
     . "curl -s -b /tmp/ck.txt http://localhost/api/products?limit=100 "
     . "-H 'Authorization: Bearer $token'";
$output = shell_exec($cmd);
$d = json_decode($output, true);

if ($d && $d['success']) {
    echo "Total products: " . ($d['data']['total'] ?? 0) . "\n";
    echo "Product count: " . count($d['data']['data'] ?? []) . "\n";
    if (!empty($d['data']['data'])) {
        echo "First product: " . $d['data']['data'][0]['name'] . "\n";
    }
} else {
    echo "FAILED: " . ($d['message'] ?? 'unknown error') . "\n";
}
