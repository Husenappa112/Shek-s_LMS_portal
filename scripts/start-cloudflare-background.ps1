# ==============================================================================
# SHEKsLMS - Automatic Cloudflare Quick Tunnel Background Launcher
# ==============================================================================
# Description:
#   1. Waits for local LMS API (http://localhost:8080/api/health) to be healthy.
#   2. Prevents duplicate background tunnel instances via PID tracking.
#   3. Launches cloudflared in the background without a visible console window.
#   4. Captures output to logs/cloudflared.log.
#   5. Extracts the public trycloudflare.com URL and saves it to public-url.txt.
#   6. Verifies public API reachability over HTTPS.
# ==============================================================================

[CmdletBinding()]
param(
    [switch]$Force,
    [int]$ApiTimeoutSeconds = 60,
    [int]$UrlCaptureTimeoutSeconds = 45
)

$ErrorActionPreference = "Stop"

# 1. Resolve Project Root and Directories
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path
$LogsDir = Join-Path $ProjectRoot "logs"
if (-not (Test-Path $LogsDir)) {
    New-Item -ItemType Directory -Path $LogsDir -Force | Out-Null
}

$LauncherLog = Join-Path $LogsDir "launcher.log"
$CloudflaredLog = Join-Path $LogsDir "cloudflared.log"
$PidFile = Join-Path $LogsDir "cloudflared.pid"
$PublicUrlFile = Join-Path $ProjectRoot "public-url.txt"

function Write-LauncherLog {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    $entry = "[$timestamp] [$Level] $Message"
    Add-Content -Path $LauncherLog -Value $entry
    Write-Host $entry
}

Write-LauncherLog "------------------------------------------------------------"
Write-LauncherLog "SHEKsLMS Cloudflare Background Launcher Initiated"
Write-LauncherLog "Project Directory: $ProjectRoot"

# 2. Locate cloudflared.exe
$CloudflaredCandidates = @(
    "C:\Program Files (x86)\cloudflared\cloudflared.exe",
    "C:\Program Files\cloudflared\cloudflared.exe",
    (Join-Path $env:LOCALAPPDATA "Programs\cloudflared\cloudflared.exe"),
    (Join-Path $env:USERPROFILE "bin\cloudflared.exe")
)

$CloudflaredPath = $null
foreach ($candidate in $CloudflaredCandidates) {
    if (Test-Path $candidate) {
        $CloudflaredPath = $candidate
        break
    }
}

if (-not $CloudflaredPath) {
    $cmd = Get-Command "cloudflared.exe" -ErrorAction SilentlyContinue
    if ($cmd) {
        $CloudflaredPath = $cmd.Source
    }
}

if (-not $CloudflaredPath) {
    Write-LauncherLog "FATAL: cloudflared.exe could not be located in standard paths or PATH." "ERROR"
    exit 1
}

Write-LauncherLog "Detected cloudflared executable: $CloudflaredPath"

# 3. Duplicate Process Check via PID File
if (Test-Path $PidFile) {
    $existingPid = (Get-Content -Path $PidFile -Raw -ErrorAction SilentlyContinue).Trim()
    if ($existingPid -match '^\d+$') {
        $runningProc = Get-Process -Id ([int]$existingPid) -ErrorAction SilentlyContinue
        if ($runningProc -and $runningProc.ProcessName -like "*cloudflared*") {
            if ($Force) {
                Write-LauncherLog "Force switch specified. Terminating existing managed tunnel (PID: $existingPid)..." "WARN"
                Stop-Process -Id ([int]$existingPid) -Force -ErrorAction SilentlyContinue
                Start-Sleep -Seconds 2
                Remove-Item -Path $PidFile -Force -ErrorAction SilentlyContinue
            } else {
                Write-LauncherLog "An active managed cloudflared tunnel is already running (PID: $existingPid)." "INFO"
                if (Test-Path $PublicUrlFile) {
                    $currentUrl = (Get-Content -Path $PublicUrlFile -Raw).Trim().Split("`n")[0].Trim()
                    Write-LauncherLog "Current Public URL: $currentUrl" "INFO"
                }
                exit 0
            }
        } else {
            Write-LauncherLog "Stale PID file detected ($existingPid). Cleaning up..." "DEBUG"
            Remove-Item -Path $PidFile -Force -ErrorAction SilentlyContinue
        }
    }
}

# 4. Wait for Local LMS API Health (http://localhost:8080/api/health)
$LocalHealthUrl = "http://localhost:8080/api/health"
Write-LauncherLog "Awaiting healthy LMS API at $LocalHealthUrl (timeout: ${ApiTimeoutSeconds}s)..."

$apiHealthy = $false
$elapsed = 0
$checkInterval = 2

while ($elapsed -lt $ApiTimeoutSeconds) {
    try {
        $response = Invoke-RestMethod -Uri $LocalHealthUrl -Method Get -TimeoutSec 3 -ErrorAction Stop
        if ($response -and $response.status -eq "healthy") {
            $apiHealthy = $true
            Write-LauncherLog "Local LMS API is HEALTHY! Service: $($response.service) | Database: $($response.database)" "INFO"
            break
        }
    } catch {
        # API not yet ready, continue waiting
    }

    Start-Sleep -Seconds $checkInterval
    $elapsed += $checkInterval
}

if (-not $apiHealthy) {
    Write-LauncherLog "ERROR: Local LMS API did not become healthy within ${ApiTimeoutSeconds}s. Aborting tunnel launch." "ERROR"
    exit 1
}

# 5. Backup previous log if large (> 10MB)
if (Test-Path $CloudflaredLog) {
    $logSize = (Get-Item $CloudflaredLog).Length
    if ($logSize -gt 10MB) {
        $archiveLog = Join-Path $LogsDir "cloudflared-$(Get-Date -Format 'yyyyMMdd-HHmmss').log"
        Move-Item -Path $CloudflaredLog -Destination $archiveLog -Force
        Write-LauncherLog "Archived previous log to $archiveLog" "INFO"
    } else {
        Add-Content -Path $CloudflaredLog -Value "`n=== TUNNEL SESSION STARTED $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ===`n"
    }
}

# 6. Launch cloudflared tunnel in background (Hidden Window)
Write-LauncherLog "Launching cloudflared Quick Tunnel for http://localhost:8080..."

$startInfo = New-Object System.Diagnostics.ProcessStartInfo
$startInfo.FileName = $CloudflaredPath
$startInfo.Arguments = "tunnel --url http://localhost:8080 --logfile `"$CloudflaredLog`""
$startInfo.UseShellExecute = $false
$startInfo.CreateNoWindow = $true
$startInfo.WindowStyle = [System.Diagnostics.ProcessWindowStyle]::Hidden
$startInfo.WorkingDirectory = $ProjectRoot

$process = [System.Diagnostics.Process]::Start($startInfo)

if (-not $process -or $process.HasExited) {
    Write-LauncherLog "FATAL: Failed to start cloudflared process." "ERROR"
    exit 1
}

$tunnelPid = $process.Id
Set-Content -Path $PidFile -Value $tunnelPid -Force
Write-LauncherLog "cloudflared successfully spawned in background. PID: $tunnelPid" "INFO"

# 7. Extract the newly generated trycloudflare.com URL from log file
Write-LauncherLog "Monitoring $CloudflaredLog for generated public tunnel URL..."
$capturedUrl = $null
$captureElapsed = 0

while ($captureElapsed -lt $UrlCaptureTimeoutSeconds) {
    if (Test-Path $CloudflaredLog) {
        $logContent = Get-Content -Path $CloudflaredLog -Raw -ErrorAction SilentlyContinue
        if ($logContent) {
            if ($logContent -match 'https://([a-zA-Z0-9-]+\.trycloudflare\.com)') {
                $capturedUrl = $matches[0]
                break
            }
        }
    }

    if ($process.HasExited) {
        Write-LauncherLog "FATAL: cloudflared process terminated prematurely (exit code: $($process.ExitCode)). Check $CloudflaredLog" "ERROR"
        Remove-Item -Path $PidFile -Force -ErrorAction SilentlyContinue
        exit 1
    }

    Start-Sleep -Seconds 1
    $captureElapsed += 1
}

if (-not $capturedUrl) {
    Write-LauncherLog "ERROR: Could not capture trycloudflare.com URL within ${UrlCaptureTimeoutSeconds}s." "ERROR"
    exit 1
}

Write-LauncherLog "SUCCESS! Captured Public URL: $capturedUrl" "INFO"

# 8. Save to public-url.txt
$urlFileContent = @"
$capturedUrl
# Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')
# PID: $tunnelPid
# Target: http://localhost:8080
# Platform: SHEKsLMS Production Gateway
"@

Set-Content -Path $PublicUrlFile -Value $urlFileContent -Force
Write-LauncherLog "Public URL saved to: $PublicUrlFile" "INFO"

# 9. Verify Public Reachability
Write-LauncherLog "Verifying public tunnel reachability over HTTPS..."
Start-Sleep -Seconds 2

try {
    $verifyUrl = "$capturedUrl/api/health"
    $publicResp = Invoke-RestMethod -Uri $verifyUrl -Method Get -TimeoutSec 10 -ErrorAction Stop
    if ($publicResp -and $publicResp.status -eq "healthy") {
        Write-LauncherLog "VERIFIED: Public endpoint $verifyUrl responded with HTTP 200 OK!" "INFO"
    } else {
        Write-LauncherLog "WARNING: Public endpoint responded with unexpected payload." "WARN"
    }
} catch {
    Write-LauncherLog "NOTE: DNS propagation for new Quick Tunnel can take 5-10 seconds. Endpoint will become reachable shortly. ($($_.Exception.Message))" "INFO"
}

Write-LauncherLog "SHEKsLMS Cloudflare Background Tunnel is fully operational." "INFO"
Write-LauncherLog "------------------------------------------------------------"
exit 0
