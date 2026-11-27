# ==============================================================================
# SHEKsLMS - Unregister Windows Scheduled Task Script
# ==============================================================================

$TaskName = "SHEKsLMS-Cloudflare-QuickTunnel"

Write-Host ""
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "  SHEKsLMS - Unregistering Windows Scheduled Task" -ForegroundColor Cyan
Write-Host "==================================================================" -ForegroundColor Cyan
Write-Host "Target Task: $TaskName" -ForegroundColor White
Write-Host ""

$removed = $false

try {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false -ErrorAction Stop
    $removed = $true
    Write-Host "  [OK] Removed via PowerShell ScheduledTasks module." -ForegroundColor Green
} catch {
    # Fallback to schtasks.exe
    try {
        $res = & schtasks.exe /delete /tn $TaskName /f 2>&1
        if ($LASTEXITCODE -eq 0) {
            $removed = $true
            Write-Host "  [OK] Removed via schtasks.exe." -ForegroundColor Green
        }
    } catch {
        # Task may not exist
    }
}

if ($removed) {
    Write-Host ""
    Write-Host "[OK] Task $TaskName successfully removed from Task Scheduler." -ForegroundColor Green
} else {
    Write-Host "Task $TaskName was not found or could not be removed." -ForegroundColor Gray
}

Write-Host ""
