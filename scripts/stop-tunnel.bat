@echo off
REM ==============================================================================
REM SHEK'sLMS - Stop Cloudflare Tunnel (Windows Batch Wrapper)
REM ==============================================================================
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "stop-tunnel.ps1" %*
pause
