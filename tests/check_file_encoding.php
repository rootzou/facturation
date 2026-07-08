<?php
$content = file_get_contents('/var/www/html/application/core/MY_Controller.php');
// Find "Succ" and show surrounding bytes
$pos = strpos($content, 'Succ');
if ($pos !== false) {
    $chunk = substr($content, $pos, 20);
    echo "Text: " . $chunk . "\n";
    echo "Hex: " . bin2hex($chunk) . "\n";
}
// Also check the database.php config file
$dbconf = file_get_contents('/var/www/html/application/config/database.php');
$pos2 = strpos($dbconf, 'utf8');
if ($pos2 !== false) {
    $chunk2 = substr($dbconf, $pos2, 40);
    echo "\nDB config:\n";
    echo "Text: " . $chunk2 . "\n";
    echo "Hex: " . bin2hex($chunk2) . "\n";
}
