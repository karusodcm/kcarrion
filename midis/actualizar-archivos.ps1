# Genera archivos.json con el RPTDOCMSJ_* y el RPTDOCUMENTOSAL_* más recientes de esta carpeta.
$dir = $PSScriptRoot
$names = @()
foreach ($p in 'RPTDOCMSJ_*','RPTDOCUMENTOSAL_*') {
  $f = Get-ChildItem -Path $dir -File | Where-Object { $_.Name -like $p -and $_.Extension -match "^.xlsx?$" } | Sort-Object Name -Descending | Select-Object -First 1
  if ($f) { $names += $f.Name } else { Write-Warning "No se encontró $p" }
}
$json = '[' + (($names | ForEach-Object { '"' + $_ + '"' }) -join ', ') + ']'
[IO.File]::WriteAllText((Join-Path $dir 'archivos.json'), $json)
Write-Host "archivos.json: $json"
