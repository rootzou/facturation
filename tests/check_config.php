<?php
define('BASEPATH', __DIR__);
require_once '/var/www/html/application/config/database.php';
echo "Config char_set: " . $db['default']['char_set'] . "\n";
echo "Config dbcollat: " . $db['default']['dbcollat'] . "\n";
echo "Config hostname: " . $db['default']['hostname'] . "\n";
echo "Config username: " . $db['default']['username'] . "\n";

// Check env vars
echo "\nENV:\n";
echo "DATABASE_HOST: " . (getenv('DATABASE_HOST') ?: 'not set') . "\n";
echo "DATABASE_USER: " . (getenv('DATABASE_USER') ?: 'not set') . "\n";
echo "DATABASE_PASS: " . (getenv('DATABASE_PASS') ?: 'not set') . "\n";
echo "DATABASE_NAME: " . (getenv('DATABASE_NAME') ?: 'not set') . "\n";
echo "CI_ENV: " . (getenv('CI_ENV') ?: 'not set') . "\n";
