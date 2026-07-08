<?php
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
$m->set_charset('utf8mb4');
$r = $m->query('SELECT id, name, HEX(name) as hex_name FROM products ORDER BY id');
echo "Charset: " . $m->get_charset()->charset . "\n";
while ($row = $r->fetch_assoc()) {
    echo $row['id'] . "\t" . $row['name'] . "\t[" . $row['hex_name'] . "]\n";
}
