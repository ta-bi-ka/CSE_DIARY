<#
Checks:
- Processes listening on port 5000
- HTTP request to http://127.0.0.1:5000/api/health (direct IP)
- HTTP request to http://localhost:5000/api/health (DNS)
- Environment and WinHTTP proxy settings and a proxied vs bypassed request comparison
#>

Write-Host "1) Checking listeners on port 5000..." -ForegroundColor Cyan
$listeners = netstat -ano | findstr ":5000"
if (-not $listeners) {
  Write-Host "No listeners found on port 5000." -ForegroundColor Yellow
} else {
  Write-Host $listeners
  $pids = ($listeners -split '\r?\n' | ForEach-Object {
    if ($_ -match '\s+(\d+)$') { $matches[1] }
  } | Sort-Object -Unique) -ne $null
  foreach ($pid in $pids) {
    if ($pid) {
      Write-Host "PID $pid -> process info:" -ForegroundColor Green
      tasklist /FI "PID eq $pid"
    }
  }
}

Write-Host "`n2) Testing HTTP endpoint using 127.0.0.1 (no DNS)..." -ForegroundColor Cyan
$uri127 = 'http://127.0.0.1:5000/api/health'
try {
  $resp127 = Invoke-RestMethod -Uri $uri127 -TimeoutSec 5 -ErrorAction Stop
  Write-Host "127.0.0.1 request succeeded:" -ForegroundColor Green
  $resp127 | ConvertTo-Json -Depth 5 | Write-Host
} catch {
  Write-Host "127.0.0.1 request FAILED:" -ForegroundColor Red
  Write-Host $_.Exception.Message
}

Write-Host "`n3) Testing HTTP endpoint using localhost (may use proxy)..." -ForegroundColor Cyan
$urllocal = 'http://localhost:5000/api/health'
try {
  $respLocal = Invoke-RestMethod -Uri $urllocal -TimeoutSec 5 -ErrorAction Stop
  Write-Host "localhost request succeeded:" -ForegroundColor Green
  $respLocal | ConvertTo-Json -Depth 5 | Write-Host
} catch {
  Write-Host "localhost request FAILED:" -ForegroundColor Red
  Write-Host $_.Exception.Message
}

Write-Host "`n4) Check environment proxy variables (HTTP_PROXY / HTTPS_PROXY / NO_PROXY)..." -ForegroundColor Cyan
Write-Host "HTTP_PROXY  = '$env:HTTP_PROXY'"
Write-Host "HTTPS_PROXY = '$env:HTTPS_PROXY'"
Write-Host "NO_PROXY    = '$env:NO_PROXY'"

Write-Host "`n5) Check WinHTTP proxy (netsh)..." -ForegroundColor Cyan
try {
  netsh winhttp show proxy
} catch {
  Write-Host "Failed to run netsh winhttp show proxy: $_" -ForegroundColor Yellow
}

Write-Host "`n6) Test bypassing proxy explicitly (Invoke-RestMethod -Proxy $null)..." -ForegroundColor Cyan
try {
  $respBypass = Invoke-RestMethod -Uri $urllocal -TimeoutSec 5 -Proxy $null -ErrorAction Stop
  Write-Host "localhost request with proxy bypass succeeded:" -ForegroundColor Green
  $respBypass | ConvertTo-Json -Depth 5 | Write-Host
} catch {
  Write-Host "Bypass request FAILED:" -ForegroundColor Red
  Write-Host $_.Exception.Message
}

Write-Host "`n7) Summary hints:" -ForegroundColor Cyan
Write-Host "- If 127.0.0.1 works but localhost fails, DNS or proxy may be intercepting localhost." -ForegroundColor Yellow
Write-Host "- If bypass (-Proxy $null) works but normal request fails, a proxy is interfering." -ForegroundColor Yellow
Write-Host "- If netsh shows a proxy, run 'netsh winhttp reset proxy' to clear or configure as needed." -ForegroundColor Yellow

Write-Host "`nScript finished." -ForegroundColor Cyan
