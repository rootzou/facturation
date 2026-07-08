<?php
define('ENVIRONMENT', isset($_SERVER['CI_ENV']) ? $_SERVER['CI_ENV'] : 'development');

if (ENVIRONMENT === 'development') {
    error_reporting(-1);
    ini_set('display_errors', 1);
}

$system_path = 'system';
$application_folder = 'application';

$view_folder = '';

define('BASEPATH', str_replace('\\', '/', $system_path) . '/');
define('FCPATH', __DIR__ . '/');
define('APPPATH', $application_folder . '/');
define('VIEWPATH', $view_folder === '' ? APPPATH . 'views/' : $view_folder);

require_once BASEPATH . 'core/CodeIgniter.php';
