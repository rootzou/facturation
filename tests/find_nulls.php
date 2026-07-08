<?php
$data = file_get_contents("/var/www/html/application/controllers/api/Auth.php");
$len = strlen($data);
for ($i = 0; $i < $len - 3; $i++) {
    if (ord($data[$i]) == 0 && ord($data[$i+1]) == 0 && ord($data[$i+2]) == 0 && ord($data[$i+3]) == 0) {
        $ctx = substr($data, max(0,$i-10), 30);
        echo "Offset $i: " . bin2hex($ctx) . "\n";
        while ($i < $len-1 && ord($data[$i]) == 0) $i++;
    }
}
