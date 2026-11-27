# ==============================================================================
# SHEKsLMS - Stop Cloudflare Tunnel Management Script
# ==============================================================================
# IMPORTANT: This script ONLY stops the cloudflared process.
# It NEVER touches Docker containers, MongoDB, Backend, or Nginx.
# ==============================================================================

[CmdletBinding()]
param(
    [switch]$All
)

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path
$LogsDir = Join-Path $ProjectRoot "logs"
$PidFile = Join-Path $LogsDir "cloudflared.pid"
$PublicUrlFile = Join-Path $ProjectRoot "public-url.txt"

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  SHEKsLMS - Stopping Cloudflare Tunnel" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host ""

$stoppedAny = $false

# 1. Stop Managed Background Instance via PID File
if (Test-Path $PidFile) {
    $tunnelPid = (Get-Content -Path $PidFile -Raw -ErrorAction SilentlyContinue).Trim()
    if ($tunnelPid -match '^\d+$') {
        $proc = Get-Process -Id ([int]$tunnelPid) -ErrorAction SilentlyContinue
        if ($proc) {
            Write-Host "Stopping managed cloudflared tunnel process (PID: $tunnelPid)..." -ForegroundColor Yellow
            Stop-Process -Id ([int]$tunnelPid) -Force -ErrorAction SilentlyContinue
            Write-Host "  [OK] Terminated managed cloudflared PID $tunnelPid." -ForegroundColor Green
            $stoppedAny = $true
        } else {
            Write-Host "Managed cloudflared process (PID: $tunnelPid) was not currently running." -ForegroundColor Gray
        }
    }
    Remove-Item -Path $PidFile -Force -ErrorAction SilentlyContinue
}

# 2. Optionally Stop All cloudflared instances if -All is specified
if ($All) {
    $otherProcs = Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue
    if ($otherProcs) {
        Write-Host "Stopping all other running cloudflared processes (-All specified)..." -ForegroundColor Yellow
        foreach ($p in $otherProcs) {
            Write-Host "  Terminating PID $($p.Id)..." -ForegroundColor Yellow
            Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
            $stoppedAny = $true
        }
    }
}

if ($stoppedAny) {
    if (Test-Path $PublicUrlFile) {
        $prevUrl = (Get-Content -Path $PublicUrlFile -Raw).Trim().Split("`n")[0].Trim()
        Set-Content -Path $PublicUrlFile -Value "# Tunnel Stopped at $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')`n# Previous URL: $prevUrl" -Force
    }
    Write-Host ""
    Write-Host "------------------------------------------------------------------" -ForegroundColor Green
    Write-Host "  Cloudflare tunnel has been successfully stopped." -ForegroundColor Green
    Write-Host "  Docker containers, MongoDB, Backend, and Nginx remain untouched." -ForegroundColor Cyan
    Write-Host "------------------------------------------------------------------" -ForegroundColor Green
} else {
    Write-Host "No active managed cloudflared process found to stop." -ForegroundColor Gray
    Write-Host "(If you have a manual console window running cloudflared, close that window or use -All)." -ForegroundColor Gray
}

Write-Host ""
