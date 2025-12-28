param(
    [int]$Port = 5000,
    [int]$TimeoutSeconds = 20
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Push-Location (Join-Path $scriptDir '..')

Write-Host "Starting server in $(Get-Location) using node src/server.js"
$node = Get-Command node -ErrorAction SilentlyContinue
if (-not $node) { Write-Error "Node.js not found in PATH."; Pop-Location; exit 2 }

#$ Start server detached and capture the process
$proc = Start-Process -FilePath node -ArgumentList 'src/server.js' -PassThru

$end = (Get-Date).AddSeconds($TimeoutSeconds)
while ((Get-Date) -lt $end) {
    try {
        $r = Invoke-RestMethod -Uri "http://localhost:$Port/api/health" -TimeoutSec 2
        Write-Host "Health check success:" -ForegroundColor Green
        $r | ConvertTo-Json -Depth 5 | Write-Host
        Pop-Location
        exit 0
    } catch {
        Start-Sleep -Milliseconds 500
    }
}

Write-Error "Health check failed after $TimeoutSeconds seconds."
try { $proc | Stop-Process -Force } catch {}
Pop-Location
exit 1