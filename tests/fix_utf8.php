<?php
$m = new mysqli('mysql', 'saas_user', 'saas_password', 'saas_facturation');
$m->set_charset('utf8mb4');

$fixes = [
    "Logo & Identité" => 5,
    "Pack Réseaux Sociaux" => 7,
    "Hébergement Premium" => 8,
    "Serveur Dédié" => 11,
    "Audit Sécurité" => 15,
    "Rédaction Web SEO" => 16,
    "Vidéo Publicitaire" => 18,
    "Câble RJ45 3m" => 20,
    "Clavier Mécanique" => 24,
    "Écran 27 Pouces 4K" => 26,
    "Caméra IP HD" => 30,
    "Firewall Matériel" => 34,
];

foreach ($fixes as $correctName => $id) {
    $stmt = $m->prepare("UPDATE products SET name = ? WHERE id = ?");
    $stmt->bind_param('si', $correctName, $id);
    if ($stmt->execute()) {
        echo "OK id=$id => $correctName\n";
    } else {
        echo "FAIL id=$id: " . $stmt->error . "\n";
    }
}

// Verify
echo "\n=== VERIFICATION ===\n";
$r = $m->query("SELECT id, name, HEX(name) FROM products WHERE id IN (" . implode(',', array_keys($fixes)) . ") ORDER BY id");
while ($row = $r->fetch_assoc()) {
    echo $row['id'] . "\t" . $row['name'] . "\t[" . $row['HEX(name)'] . "]\n";
}
