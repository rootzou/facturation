param([string]$dir)
$files = Get-ChildItem -Recurse -Filter "*.php" -LiteralPath $dir
$fixed = 0
foreach ($file in $files) {
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $original = $bytes.Clone()
    
    # Fix 1: Null bytes (00 00 00 00) -> C3 A8 (e)
    $idx = 0
    while ($idx -le $bytes.Length - 4) {
        if ($bytes[$idx] -eq 0 -and $bytes[$idx+1] -eq 0 -and $bytes[$idx+2] -eq 0 -and $bytes[$idx+3] -eq 0) {
            $bytes[$idx] = 0xC3
            $bytes[$idx+1] = 0xA8
            # Shift remaining bytes left by 2
            for ($k = $idx+2; $k -lt $bytes.Length - 2; $k++) {
                $bytes[$k] = $bytes[$k+2]
            }
            $bytes = $bytes[0..($bytes.Length-3)]
            $idx += 2
        } else { $idx++ }
    }
    
    # Fix 2: Double-encoded e (C3 83 C2 A9) -> C3 A9
    $idx = 0
    while ($idx -le $bytes.Length - 4) {
        if ($bytes[$idx] -eq 0xC3 -and $bytes[$idx+1] -eq 0x83 -and $bytes[$idx+2] -eq 0xC2 -and $bytes[$idx+3] -eq 0xA9) {
            $bytes[$idx] = 0xC3; $bytes[$idx+1] = 0xA9
            for ($k = $idx+2; $k -lt $bytes.Length - 2; $k++) { $bytes[$k] = $bytes[$k+2] }
            $bytes = $bytes[0..($bytes.Length-3)]
            $idx += 2
        } else { $idx++ }
    }
    
    # Fix 3: Double-encoded e grave (C3 83 C2 A8) -> C3 A8
    $idx = 0
    while ($idx -le $bytes.Length - 4) {
        if ($bytes[$idx] -eq 0xC3 -and $bytes[$idx+1] -eq 0x83 -and $bytes[$idx+2] -eq 0xC2 -and $bytes[$idx+3] -eq 0xA8) {
            $bytes[$idx] = 0xC3; $bytes[$idx+1] = 0xA8
            for ($k = $idx+2; $k -lt $bytes.Length - 2; $k++) { $bytes[$k] = $bytes[$k+2] }
            $bytes = $bytes[0..($bytes.Length-3)]
            $idx += 2
        } else { $idx++ }
    }
    
    if (($bytes | Compare-Object $original).Length -gt 0) {
        [System.IO.File]::WriteAllBytes($file.FullName, $bytes)
        Write-Host "Fixed: $($file.Name)"
        $fixed++
    }
}
Write-Host "Total fixed: $fixed"
