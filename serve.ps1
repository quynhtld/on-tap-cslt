# Máy chủ web nhỏ chạy tại máy (chỉ localhost), để video YouTube nhúng phát được.
# Chạy bằng Mo-website.bat. Đóng cửa sổ này để tắt.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$port = 8123
$types = @{ '.html'='text/html; charset=utf-8'; '.js'='application/javascript; charset=utf-8'; '.css'='text/css; charset=utf-8';
  '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.svg'='image/svg+xml'; '.cpp'='text/plain; charset=utf-8';
  '.txt'='text/plain; charset=utf-8'; '.json'='application/json'; '.ico'='image/x-icon'; '.pdf'='application/pdf' }
$listener = New-Object System.Net.HttpListener
while ($true) {
  try { $listener.Prefixes.Clear(); $listener.Prefixes.Add("http://localhost:$port/"); $listener.Start(); break }
  catch { $listener = New-Object System.Net.HttpListener; $port++; if ($port -gt 8140) { throw } }
}
$url = "http://localhost:$port/"
Write-Host ""
Write-Host "  Web on thi CSLT dang chay tai: $url" -ForegroundColor Green
Write-Host "  Giu cua so nay mo trong luc hoc. Dong cua so (hoac Ctrl+C) de tat." -ForegroundColor Yellow
Write-Host ""
if (-not $env:CSLT_NOOPEN) { Start-Process $url }
while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  $res = $ctx.Response
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath).TrimStart('/')
    if ($rel -eq '') { $rel = 'index.html' }
    $full = [IO.Path]::GetFullPath((Join-Path $root $rel))
    if ($full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase) -and (Test-Path $full -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($full)
      $ext = [IO.Path]::GetExtension($full).ToLower()
      $res.ContentType = if ($types.ContainsKey($ext)) { $types[$ext] } else { 'application/octet-stream' }
      $res.Headers.Add('Cache-Control', 'no-cache')
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $res.StatusCode = 404 }
  } catch { $res.StatusCode = 500 }
  finally { $res.Close() }
}
