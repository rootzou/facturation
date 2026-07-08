<?php
// Check multiple PHP files for double-encoding
$files = [
    '/var/www/html/application/core/MY_Controller.php',
    '/var/www/html/application/controllers/api/Products.php',
    '/var/www/html/application/controllers/api/Invoices.php',
    '/var/www/html/application/controllers/api/Suppliers.php',
];

foreach ($files as $file) {
    $content = file_get_contents($file);
    echo basename($file) . ":\n";
    
    // Check for UTF-8 multibyte sequences that might be double-encoded
    // A double-encoded é (C3A9) would appear as C383C2A9 (Ã©)
    $double_encoded = 0;
    $len = strlen($content);
    for ($i = 0; $i < $len - 1; $i++) {
        $byte = ord($content[$i]);
        if ($byte >= 0xC0 && $byte <= 0xDF) {
            // 2-byte UTF-8 sequence - check if it looks like double encoding
            if ($i + 1 < $len) {
                $next = ord($content[$i + 1]);
                if ($next >= 0x80 && $next <= 0xBF) {
                    // Decode this 2-byte sequence
                    $code = (($byte & 0x1F) << 6) | ($next & 0x3F);
                    // If the decoded value is 0xC0-0xDF, it's a single byte that was UTF-8 encoded
                    if ($code >= 0xC0 && $code <= 0xDF) {
                        $double_encoded++;
                    }
                }
            }
        }
    }
    
    echo "  Size: " . strlen($content) . " bytes\n";
    echo "  Double-encoded sequences: $double_encoded\n";
    
    // Check for "Succ" patterns
    $pos = 0;
    while (($pos = strpos($content, 'Succ', $pos)) !== false) {
        $chunk = substr($content, $pos, 15);
        echo "  Found: '" . $chunk . "' hex=" . bin2hex($chunk) . "\n";
        $pos++;
    }
    echo "\n";
}
