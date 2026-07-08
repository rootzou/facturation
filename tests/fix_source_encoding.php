<?php
// Fix double-encoded UTF-8 in PHP source files
// Patterns: C383C2XX -> C3XX for common French characters
$dir = '/var/www/html/application';
$iterator = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($dir));
$fixed = 0;
$files_checked = 0;

foreach ($iterator as $file) {
    if ($file->getExtension() !== 'php') continue;
    $files_checked++;
    $content = file_get_contents($file->getPathname());
    $original = $content;
    
    // Fix double-encoded French characters
    // Pattern: C383 C2A9 -> C3A9 (Ã© -> é)
    // C383 = UTF-8 of Ã (C3), C2XX = UTF-8 of latin1 char
    $replacements = [
        "\xC3\x83\xC2\xA9" => "\xC3\xA9", // é
        "\xC3\x83\xC2\xA8" => "\xC3\xA8", // è
        "\xC3\x83\xC2\xA0" => "\xC3\xA0", // à
        "\xC3\x83\xC2\xA2" => "\xC3\xA2", // â
        "\xC3\x83\xC2\xA4" => "\xC3\xA4", // ä
        "\xC3\x83\xC2\xAA" => "\xC3\xAA", // ê
        "\xC3\x83\xC2\xAB" => "\xC3\xAB", // ë
        "\xC3\x83\xC2\xAE" => "\xC3\xAE", // î
        "\xC3\x83\xC2\xAF" => "\xC3\xAF", // ï
        "\xC3\x83\xC2\xB4" => "\xC3\xB4", // ô
        "\xC3\x83\xC2\xB6" => "\xC3\xB6", // ö
        "\xC3\x83\xC2\xB9" => "\xC3\xB9", // ù
        "\xC3\x83\xC2\xBB" => "\xC3\xBB", // û
        "\xC3\x83\xC2\xBC" => "\xC3\xBC", // ü
        "\xC3\x83\xC2\xA7" => "\xC3\xA7", // ç
        "\xC3\x83\xC2\x89" => "\xC3\x89", // É
        "\xC3\x83\xC2\x88" => "\xC3\x88", // È
        "\xC3\x83\xC2\x87" => "\xC3\x87", // Ç
        "\xC3\x83\xC2\x8A" => "\xC3\x8A", // Ê
        "\xC3\x83\xC2\x8B" => "\xC3\x8B", // Ë
        "\xC3\x83\xC2\x8E" => "\xC3\x8E", // Î
        "\xC3\x83\xC2\x8F" => "\xC3\x8F", // Ï
        "\xC3\x83\xC2\x94" => "\xC3\x94", // Ô
        "\xC3\x83\xC2\x99" => "\xC3\x99", // Ù
        "\xC3\x83\xC2\x9B" => "\xC3\x9B", // Û
        "\xC3\x83\xC2\x9C" => "\xC3\x9C", // Ü
        "\xC2\xB0"        => "\xC2\xB0", // ° (not double-encoded, but single)
    ];
    
    $content = str_replace(array_keys($replacements), array_values($replacements), $content);
    
    if ($content !== $original) {
        file_put_contents($file->getPathname(), $content);
        echo "Fixed: " . $file->getPathname() . "\n";
        $fixed++;
    }
}

echo "\nChecked $files_checked files, fixed $fixed files.\n";
