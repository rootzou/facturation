#!/bin/sh
# Test product 34 via PHP API directly
curl -s -c /tmp/ck3.txt http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@techtunisie.tn","password":"password123"}' > /tmp/login3.json

TOKEN=$(php -r '$d=json_decode(file_get_contents("/tmp/login3.json"));echo $d->data->token;')

echo "Testing product 34..."
curl -s -b /tmp/ck3.txt http://localhost/api/products/34 \
  -H "Authorization: Bearer $TOKEN" > /tmp/prod34.json

php -r '
$d = json_decode(file_get_contents("/tmp/prod34.json"));
if ($d->success) {
  echo "Name: " . $d->data->name . "\n";
  echo "Hex: " . bin2hex($d->data->name) . "\n";
} else {
  echo "ERROR: " . $d->message . "\n";
}
'
