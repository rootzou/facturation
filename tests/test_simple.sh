#!/bin/sh
# Login
curl -s -c /tmp/ck.txt http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@techtunisie.tn","password":"password123"}' > /tmp/login_resp.json

TOKEN=$(php -r '$d=json_decode(file_get_contents("/tmp/login_resp.json"));echo $d->data->token;')

echo "Token: $TOKEN"

# Use the cookie file
curl -s -b /tmp/ck.txt "http://localhost/api/products?limit=100" \
  -H "Authorization: Bearer $TOKEN" > /tmp/prods.json

php -r '
$d = json_decode(file_get_contents("/tmp/prods.json"));
if ($d && $d->success) {
  echo "Total: " . $d->data->total . "\n";
  echo "Count: " . count($d->data->data) . "\n";
  if (count($d->data->data) > 0) {
    echo "First: " . $d->data->data[0]->name . "\n";
  }
} else {
  echo "FAILED: " . ($d->message ?? "no response") . "\n";
}
'
