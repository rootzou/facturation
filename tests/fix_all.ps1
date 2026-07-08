$dir = "C:\Users\HP\Desktop\zouhaier\facturation\application"
$files = Get-ChildItem -Recurse -Filter "*.php" -LiteralPath $dir
$fixed = 0
$processed = 0
foreach ($file in $files) {
    $processed++
    $bytes = [System.IO.File]::ReadAllBytes($file.FullName)
    $changed = $false
    
    # Fix null bytes (00 00 00 00) -> C3 A8
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0 -and $bytes[$i+1] -eq 0 -and $bytes[$i+2] -eq 0 -and $bytes[$i+3] -eq 0) {
            $newBytes.Add(0xC3); $newBytes.Add(0xA8)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded e acute: C3 83 C2 A9 -> C3 A9
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xA9) {
            $newBytes.Add(0xC3); $newBytes.Add(0xA9)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded e grave: C3 83 C2 A8 -> C3 A8
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xA8) {
            $newBytes.Add(0xC3); $newBytes.Add(0xA8)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded a with circumflex: C3 83 C2 A2 -> C3 A2
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xA2) {
            $newBytes.Add(0xC3); $newBytes.Add(0xA2)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded c with cedilla: C3 83 C2 A7 -> C3 A7
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xA7) {
            $newBytes.Add(0xC3); $newBytes.Add(0xA7)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded e with circumflex: C3 83 C2 AA -> C3 AA
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xAA) {
            $newBytes.Add(0xC3); $newBytes.Add(0xAA)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded o with circumflex: C3 83 C2 B4 -> C3 B4
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xB4) {
            $newBytes.Add(0xC3); $newBytes.Add(0xB4)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded u with grave: C3 83 C2 B9 -> C3 B9
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0xB9) {
            $newBytes.Add(0xC3); $newBytes.Add(0xB9)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    # Fix double-encoded E acute: C3 83 C2 89 -> C3 89
    $newBytes = New-Object 'System.Collections.Generic.List[byte]'
    $i = 0
    while ($i -lt $bytes.Length) {
        if ($i -le $bytes.Length - 4 -and $bytes[$i] -eq 0xC3 -and $bytes[$i+1] -eq 0x83 -and $bytes[$i+2] -eq 0xC2 -and $bytes[$i+3] -eq 0x89) {
            $newBytes.Add(0xC3); $newBytes.Add(0x89)
            $i += 4; $changed = $true
        } else { $newBytes.Add($bytes[$i]); $i++ }
    }
    $bytes = $newBytes.ToArray()
    
    if ($changed) {
        [System.IO.File]::WriteAllBytes($file.FullName, $bytes)
        Write-Host "Fixed: $($file.Name)"
        $fixed++
    }
}
Write-Host "Processed: $processed, Fixed: $fixed"
