# ==============================================================================
# SHEKsLMS - System and Cloudflare Tunnel Status Reporter
# ==============================================================================
# Reports:
#   1. Docker availability
#   2. Local Gateway status
#   3. Backend API health
#   4. MongoDB database health
#   5. cloudflared process status
#   6. Current public URL and live HTTPS reachability
#   7. Latest log file paths and recent activity
# ==============================================================================

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path
$LogsDir = Join-Path $ProjectRoot "logs"
$PidFile = Join-Path $LogsDir "cloudflared.pid"
$PublicUrlFile = Join-Path $ProjectRoot "public-url.txt"
$CloudflaredLog = Join-Path $LogsDir "cloudflared.log"
$LauncherLog = Join-Path $LogsDir "launcher.log"

Write-Host ""
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host "                    SHEKsLMS - SYSTEM AND TUNNEL STATUS REPORT                  " -ForegroundColor Cyan
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host "Report Timestamp: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Gray
Write-Host "Project Root:     $ProjectRoot" -ForegroundColor Gray
Write-Host ""

# 1. Docker Engine Availability
Write-Host "[1/7] Docker Availability:" -ForegroundColor Yellow
$dockerOk = $false
try {
    $dockerCheck = docker ps 2>&1
    if ($LASTEXITCODE -eq 0) {
        $dockerOk = $true
        Write-Host "      Status:   AVAILABLE (Docker Engine running)" -ForegroundColor Green
    } else {
        Write-Host "      Status:   UNAVAILABLE (Docker command returned error code $LASTEXITCODE)" -ForegroundColor Red
    }
} catch {
    Write-Host "      Status:   NOT FOUND or Docker Desktop not running ($($_.Exception.Message))" -ForegroundColor Red
}

# 2. Local Stack & Nginx Gateway
Write-Host ""
Write-Host "[2/7] Local Gateway and Port Status (http://localhost:8080):" -ForegroundColor Yellow
$gatewayOk = $false
try {
    $gwTest = Test-NetConnection -ComputerName "localhost" -Port 8080 -InformationLevel Quiet -WarningAction SilentlyContinue
    if ($gwTest) {
        $gatewayOk = $true
        Write-Host "      Status:   LISTENING (Port 8080 open on localhost)" -ForegroundColor Green
    } else {
        Write-Host "      Status:   NOT LISTENING (Port 8080 connection refused)" -ForegroundColor Red
    }
} catch {
    Write-Host "      Status:   CHECK FAILED ($($_.Exception.Message))" -ForegroundColor Red
}

# 3. Backend API Health
Write-Host ""
Write-Host "[3/7] Backend API Health (http://localhost:8080/api/health):" -ForegroundColor Yellow
$apiOk = $false
$dbStatus = "Unknown"
try {
    $apiResp = Invoke-RestMethod -Uri "http://localhost:8080/api/health" -Method Get -TimeoutSec 3 -ErrorAction Stop
    if ($apiResp -and $apiResp.status -eq "healthy") {
        $apiOk = $true
        $dbStatus = $apiResp.database
        Write-Host "      Status:   HEALTHY (HTTP 200 OK)" -ForegroundColor Green
        Write-Host "      Service:  $($apiResp.service)" -ForegroundColor White
        Write-Host "      Version:  $($apiResp.version)" -ForegroundColor White
        Write-Host "      Database: $dbStatus" -ForegroundColor Green
    } else {
        Write-Host "      Status:   UNHEALTHY (Unexpected response payload)" -ForegroundColor Red
    }
} catch {
    Write-Host "      Status:   UNREACHABLE ($($_.Exception.Message))" -ForegroundColor Red
}

# 4. MongoDB Health
Write-Host ""
Write-Host "[4/7] MongoDB Database Health:" -ForegroundColor Yellow
if ($dbStatus -like "*Connected*") {
    Write-Host "      Status:   CONNECTED AND OPERATIONAL ($dbStatus)" -ForegroundColor Green
} else {
    Write-Host "      Status:   NOT CONFIRMED ($dbStatus)" -ForegroundColor Yellow
}

# 5. cloudflared Process Status
Write-Host ""
Write-Host "[5/7] Cloudflare Tunnel Process:" -ForegroundColor Yellow
$allCloudflared = Get-Process -Name "cloudflared" -ErrorAction SilentlyContinue
$managedPid = if (Test-Path $PidFile) { (Get-Content -Path $PidFile -Raw -ErrorAction SilentlyContinue).Trim() } else { $null }

if ($managedPid -and ($managedProc = Get-Process -Id ([int]$managedPid) -ErrorAction SilentlyContinue)) {
    $startTime = $managedProc.StartTime.ToString("yyyy-MM-dd HH:mm:ss")
    $uptime = (New-TimeSpan -Start $managedProc.StartTime -End (Get-Date)).ToString("hh\:mm\:ss")
    $memMb = [math]::Round($managedProc.WorkingSet64 / 1MB, 2)
    Write-Host "      Status:   RUNNING (Managed Background Process)" -ForegroundColor Green
    Write-Host "      PID:      $managedPid" -ForegroundColor White
    Write-Host "      Uptime:   $uptime (Started: $startTime)" -ForegroundColor White
    Write-Host "      Memory:   $memMb MB" -ForegroundColor White
} elseif ($allCloudflared) {
    Write-Host "      Status:   RUNNING (Interactive / Unmanaged Process)" -ForegroundColor Yellow
    foreach ($p in $allCloudflared) {
        $memMb = [math]::Round($p.WorkingSet64 / 1MB, 2)
        Write-Host "      PID:      $($p.Id) (Memory: $memMb MB)" -ForegroundColor White
    }
} else {
    Write-Host "      Status:   NOT RUNNING" -ForegroundColor Red
}

# 6. Current Public URL & Public Connectivity Test
Write-Host ""
Write-Host "[6/7] Public URL and Live Connectivity:" -ForegroundColor Yellow
$publicUrl = $null
if (Test-Path $PublicUrlFile) {
    $rawUrl = (Get-Content -Path $PublicUrlFile -Raw -ErrorAction SilentlyContinue).Trim().Split("`n")[0].Trim()
    if ($rawUrl -match '^https://[a-zA-Z0-9-]+\.trycloudflare\.com') {
        $publicUrl = $rawUrl
    }
}

if ($publicUrl) {
    Write-Host "      Public URL: $publicUrl" -ForegroundColor Cyan
    Write-Host "      Testing public endpoint reachability..." -NoNewline
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    try {
        $pubResp = Invoke-RestMethod -Uri "$publicUrl/api/health" -Method Get -TimeoutSec 10 -ErrorAction Stop
        $sw.Stop()
        if ($pubResp -and $pubResp.status -eq "healthy") {
            Write-Host " [PASS] (Latency: $($sw.ElapsedMilliseconds) ms)" -ForegroundColor Green
            Write-Host "      Verification: Public HTTPS traffic is successfully proxied to LMS local stack!" -ForegroundColor Green
        } else {
            Write-Host " [WARN] (Unexpected response)" -ForegroundColor Yellow
        }
    } catch {
        $sw.Stop()
        Write-Host " [FAILED] ($($_.Exception.Message))" -ForegroundColor Red
    }
} else {
    Write-Host "      Public URL: NOT DETECTED (public-url.txt empty or missing)" -ForegroundColor Yellow
}

# 7. Log File Locations & Recent Entries
Write-Host ""
Write-Host "[7/7] Log File Locations:" -ForegroundColor Yellow
Write-Host "      Launcher Log:    $LauncherLog" -ForegroundColor White
Write-Host "      Cloudflared Log: $CloudflaredLog" -ForegroundColor White

if (Test-Path $CloudflaredLog) {
    Write-Host ""
    Write-Host "      Latest 5 lines from cloudflared.log:" -ForegroundColor Gray
    Get-Content -Path $CloudflaredLog -Tail 5 -ErrorAction SilentlyContinue | ForEach-Object {
        Write-Host "        $_" -ForegroundColor DarkGray
    }
}

Write-Host ""
Write-Host "================================================================================" -ForegroundColor Cyan
Write-Host ""
