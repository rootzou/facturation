<?php
defined('BASEPATH') OR exit('No direct script access allowed');

if (!function_exists('uuid_v4')) {
    function uuid_v4()
    {
        $data = random_bytes(16);
        $data[6] = chr(ord($data[6]) & 0x0f | 0x40);
        $data[8] = chr(ord($data[8]) & 0x3f | 0x80);
        return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($data), 4));
    }
}

if (!function_exists('generate_token')) {
    function generate_token()
    {
        return bin2hex(random_bytes(32));
    }
}

if (!function_exists('validate_date')) {
    function validate_date($date, $format = 'Y-m-d')
    {
        $d = DateTime::createFromFormat($format, $date);
        return $d && $d->format($format) === $date;
    }
}

if (!function_exists('format_currency')) {
    function format_currency($amount, $currency = 'TND')
    {
        return number_format($amount, 2, ',', ' ') . ' ' . $currency;
    }
}
