<?php
defined('BASEPATH') OR exit('No direct script access allowed');
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>404 Page non trouvée</title>
<style>
body { font-family: Arial, sans-serif; margin: 20px; }
.error { border:1px solid #ddd; padding:15px; background:#f8f8f8; }
h1 { color:#c00; font-size:18px; }
p { margin:5px 0; color:#333; }
</style>
</head>
<body>
<div class="error">
<h1><?php echo $heading; ?></h1>
<p><?php echo $message; ?></p>
</div>
</body>
</html>
