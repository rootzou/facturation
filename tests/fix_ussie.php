<?php
// Fix the "ussie" -> "ussie" wrong accent
$path = '/var/www/html/application/controllers/api/Auth.php';
$data = file_get_contents($path);

// Replace incorrect "rèussie" with "réussie"
$data = str_replace("r\xC3\xA8ussie", "r\xC3\xA9ussie", $data, $count);
file_put_contents($path, $data);
echo "Fixed $count occurrences of 'rèussie' -> 'réussie'\n";

// Also fix the same in other files
$root = '/var/www/html/application';
$it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root));
$total = 0;
foreach ($it as $file) {
    if (!$file->isFile() || $file->getExtension() !== 'php') continue;
    $data = file_get_contents($file->getRealPath());
    $d = str_replace("r\xC3\xA8ussie", "r\xC3\xA9ussie", $data, $c);
    if ($c > 0) {
        file_put_contents($file->getRealPath(), $d);
        $total += $c;
    }
}
echo "Fixed $total total occurrences across all files.\n";
