#!/bin/sh
TOKEN=$(curl -s http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@techtunisie.tn","password":"password123"}' | \
  php -r '$d=json_decode(file_get_contents("php://stdin"));echo $d->data->token;')

echo "Token: $TOKEN"

curl -s http://localhost/api/products/20 \
  -H "Authorization: Bearer $TOKEN" | \
  php -r '
$d = json_decode(file_get_contents("php://stdin"));
if ($d->success) {
  echo "Name: " . $d->data->name . "\n";
  echo "Hex: " . bin2hex($d->data->name) . "\n";
} else {
  echo "ERROR: " . $d->message . "\n";
}
'
