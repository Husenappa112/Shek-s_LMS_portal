@echo off
REM ==============================================================================
REM SHEK'sLMS - Start Cloudflare Tunnel (Windows Batch Launcher)
REM ==============================================================================
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "start-tunnel.ps1" %*
pause
