<?php
defined('BASEPATH') OR exit('No direct script access allowed');
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Erreur PHP</title>
<style>
body { font-family: Arial, sans-serif; margin: 20px; }
.error { border:1px solid #ddd; padding:15px; background:#f8f8f8; }
h1 { color:#c00; font-size:18px; }
p { margin:5px 0; }
.backtrace { font-size:12px; color:#555; }
</style>
</head>
<body>
<div class="error">
<h1>Une erreur PHP est survenue</h1>
<p><strong>Message :</strong> <?php echo $message; ?></p>
<p><strong>Fichier :</strong> <?php echo $filepath; ?></p>
<p><strong>Ligne :</strong> <?php echo $line; ?></p>
</div>
<?php if (defined('SHOW_DEBUG_BACKTRACE') && SHOW_DEBUG_BACKTRACE === TRUE): ?>
<div class="backtrace">
<h2>Backtrace</h2>
<?php foreach (debug_backtrace() as $error): ?>
<p><?php echo $error['file']; ?> : <?php echo $error['line']; ?></p>
<?php endforeach; ?>
</div>
<?php endif; ?>
</body>
</html>
