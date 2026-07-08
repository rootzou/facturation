<?php
defined('BASEPATH') OR exit('No direct script access allowed');
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Exception - <?php echo $exception->getMessage(); ?></title>
<style>
body { font-family: Arial, sans-serif; margin: 20px; }
.error { border:1px solid #ddd; padding:15px; background:#f8f8f8; }
h1 { color:#c00; font-size:18px; }
p { margin:5px 0; }
</style>
</head>
<body>
<div class="error">
<h1>Exception non gérée</h1>
<p><strong>Message :</strong> <?php echo $exception->getMessage(); ?></p>
<p><strong>Fichier :</strong> <?php echo $exception->getFile(); ?></p>
<p><strong>Ligne :</strong> <?php echo $exception->getLine(); ?></p>
</div>
</body>
</html>
