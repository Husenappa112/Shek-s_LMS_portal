# ==============================================================================
# SHEKsLMS - Windows Task Scheduler Registration Script
# ==============================================================================
# Registers the automated background task: SHEKsLMS-Cloudflare-QuickTunnel
# Features:
#   - Triggers at current Windows user sign-in (logon).
#   - Executes in the background with hidden window.
#   - Configured with restart-on-failure (3 retries at 1-minute intervals).
#   - Minimum user-level permissions (no UAC / elevated admin prompt required).
# ==============================================================================

[CmdletBinding()]
param(
    [switch]$Force
)

$TaskName = "SHEKsLMS-Cloudflare-QuickTunnel"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = (Resolve-Path (Join-Path $ScriptDir "..")).Path
$LauncherScript = Join-Path $ScriptDir "start-cloudflare-background.ps1"

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  SHEKsLMS - Registering Windows Scheduled Task" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "Task Name:        $TaskName" -ForegroundColor White
Write-Host "Launcher Script:  $LauncherScript" -ForegroundColor White
Write-Host "Target User:      $env:USERNAME" -ForegroundColor White
Write-Host ""

# Check if script exists
if (-not (Test-Path $LauncherScript)) {
    Write-Host "[ERROR] Launcher script not found at $LauncherScript" -ForegroundColor Red
    exit 1
}

$taskRegistered = $false

# Method A: Try modern PowerShell ScheduledTask cmdlets
try {
    # 1. Define Action: Launch PowerShell with Hidden Window and bypass execution policy
    $actionArgs = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$LauncherScript`""
    $action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument $actionArgs -WorkingDirectory $ProjectRoot

    # 2. Define Trigger: At user logon
    $trigger = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME

    # 3. Define Settings: Restart on failure, no time limits, battery friendly
    $settings = New-ScheduledTaskSettingsSet `
        -AllowStartIfOnBatteries `
        -DontStopIfGoingOnBatteries `
        -StartWhenAvailable `
        -RestartCount 3 `
        -RestartInterval (New-TimeSpan -Minutes 1) `
        -ExecutionTimeLimit (New-TimeSpan -Days 0)

    # 4. Define Principal: Current user with LeastPrivilege
    $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited

    # 5. Register Task
    Register-ScheduledTask `
        -TaskName $TaskName `
        -Action $action `
        -Trigger $trigger `
        -Settings $settings `
        -Principal $principal `
        -Description "SHEKsLMS automated Cloudflare Quick Tunnel background service" `
        -Force | Out-Null

    $taskRegistered = $true
    Write-Host "  [OK] Registered via PowerShell ScheduledTasks module!" -ForegroundColor Green
} catch {
    Write-Host "  [NOTE] ScheduledTasks module unavailable or requires fallback. Trying schtasks.exe... ($($_.Exception.Message))" -ForegroundColor Gray
}

# Method B: Fallback to native Windows schtasks.exe
if (-not $taskRegistered) {
    try {
        $trCommand = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File \`"$LauncherScript\`""
        $schArgs = @(
            "/create",
            "/tn", $TaskName,
            "/tr", $trCommand,
            "/sc", "onlogon",
            "/f"
        )
        $res = & schtasks.exe $schArgs 2>&1
        if ($LASTEXITCODE -eq 0) {
            $taskRegistered = $true
            Write-Host "  [OK] Registered via Windows schtasks.exe utility!" -ForegroundColor Green
        } else {
            Write-Host "[ERROR] schtasks.exe returned error: $res" -ForegroundColor Red
        }
    } catch {
        Write-Host "[ERROR] Failed to register via schtasks.exe: $($_.Exception.Message)" -ForegroundColor Red
    }
}

if ($taskRegistered) {
    Write-Host ""
    Write-Host "------------------------------------------------------------------" -ForegroundColor Green
    Write-Host "[OK] Task $TaskName successfully registered!" -ForegroundColor Green
    Write-Host "  - Trigger:       When user $env:USERNAME logs on to Windows" -ForegroundColor Cyan
    Write-Host "  - Visibility:    Hidden background process" -ForegroundColor Cyan
    Write-Host "  - Recovery:      Restarts every 1 minute on failure (up to 3 times)" -ForegroundColor Cyan
    Write-Host "  - Prerequisites: Automatically waits for Docker LMS API health" -ForegroundColor Cyan
    Write-Host "------------------------------------------------------------------" -ForegroundColor Green
    Write-Host ""
    Write-Host "To test the task right now, run:" -ForegroundColor Yellow
    Write-Host "  Start-ScheduledTask -TaskName `"$TaskName`"" -ForegroundColor White
    Write-Host "Or manage via scripts\status-tunnel.ps1" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "[ERROR] Registration failed. Ensure your user account has permission to create scheduled tasks." -ForegroundColor Red
    exit 1
}
