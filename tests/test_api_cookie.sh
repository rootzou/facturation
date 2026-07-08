#!/bin/sh
# Login and save cookies
curl -s -c /tmp/cookies.txt http://localhost/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"ahmed@techtunisie.tn","password":"password123"}' > /tmp/login.json

TOKEN=$(php -r '$d=json_decode(file_get_contents("/tmp/login.json"));echo $d->data->token;')
echo "Token: $TOKEN"
echo "Cookies:"
cat /tmp/cookies.txt

# Call products with both cookie and auth header
curl -s -b /tmp/cookies.txt http://localhost/api/products/20 \
  -H "Authorization: Bearer $TOKEN" | \
  php -r '
$d = json_decode(file_get_contents("php://stdin"));
if ($d->success) {
  echo "Name: " . $d->data->name . "\n";
  echo "Hex: " . bin2hex($d->data->name) . "\n";
} else {
  echo "ERROR: " . ($d->message ?? "unknown") . "\n";
}
'
