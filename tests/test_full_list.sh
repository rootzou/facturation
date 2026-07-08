#!/bin/sh
# Save login cookies and test products list
curl -s -c /tmp/cookies.txt http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@techtunisie.tn","password":"password123"}' > /dev/null

curl -s -b /tmp/cookies.txt http://localhost/api/products?limit=100 \
  -H "Authorization: Bearer $(php -r '$d=json_decode(file_get_contents("/tmp/cookies.txt"),true);' 2>/dev/null; curl -s http://localhost/api/auth/login -H "Content-Type: application/json" -d '{"email":"ahmed@techtunisie.tn","password":"password123"}' | php -r '$d=json_decode(file_get_contents("php://stdin"));echo $d->data->token;')" | \
  php -r '
$d = json_decode(file_get_contents("php://stdin"));
echo "success: " . ($d->success ? "true" : "false") . "\n";
echo "message: " . $d->message . "\n";
echo "data keys: " . implode(", ", array_keys((array)$d->data)) . "\n";
echo "total: " . ($d->data->total ?? "N/A") . "\n";
echo "count: " . count($d->data->data ?? []) . "\n";
echo "first: " . (($d->data->data[0]->name ?? "N/A")) . "\n";
'
