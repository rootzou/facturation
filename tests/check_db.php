<?php
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
$m->set_charset('utf8mb4');

$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id IN (1, 20, 34)");
while ($row = $r->fetch_assoc()) {
    echo "id={$row['id']} name={$row['name']} hex={$row['HEX(name)']}\n";
}
