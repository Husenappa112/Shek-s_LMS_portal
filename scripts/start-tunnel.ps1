# ==============================================================================
# SHEKsLMS - Start Cloudflare Tunnel Management Script
# ==============================================================================
[CmdletBinding()]
param(
    [switch]$Force
)

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$LauncherScript = Join-Path $ScriptDir "start-cloudflare-background.ps1"
$ProjectRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path
$PublicUrlFile = Join-Path $ProjectRoot "public-url.txt"
$PidFile = Join-Path $ProjectRoot "logs\cloudflared.pid"

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  SHEKsLMS - Starting Cloudflare Background Tunnel" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host ""

$params = @{}
if ($Force) { $params["Force"] = $true }

& $LauncherScript @params

if ($LASTEXITCODE -eq 0 -and (Test-Path $PublicUrlFile)) {
    $url = (Get-Content -Path $PublicUrlFile -Raw).Trim().Split("`n")[0].Trim()
    $pidNum = if (Test-Path $PidFile) { (Get-Content -Path $PidFile -Raw).Trim() } else { "N/A" }

    Write-Host ""
    Write-Host "------------------------------------------------------------------" -ForegroundColor Green
    Write-Host "  [OK] Cloudflare Quick Tunnel is running in background!" -ForegroundColor Green
    Write-Host "  Process ID (PID): $pidNum" -ForegroundColor Yellow
    Write-Host "  Local Endpoint:   http://localhost:8080" -ForegroundColor White
    Write-Host "  Public HTTPS URL: $url" -ForegroundColor Green
    Write-Host "------------------------------------------------------------------" -ForegroundColor Green
    Write-Host ""
} else {
    Write-Host ""
    Write-Host "[ERROR] Failed to start Cloudflare tunnel. Check logs/launcher.log for details." -ForegroundColor Red
    Write-Host ""
    exit 1
}
