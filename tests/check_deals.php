<?php
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
$m->set_charset('utf8mb4');

$r = $m->query("SELECT id, notes, HEX(notes) FROM deals WHERE notes IS NOT NULL AND notes != ''");
while ($row = $r->fetch_assoc()) {
    echo "id={$row['id']} hex={$row['HEX(notes)']}\n";
    echo "  raw: {$row['notes']}\n\n";
}
