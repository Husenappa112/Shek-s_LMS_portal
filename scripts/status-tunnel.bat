@echo off
REM ==============================================================================
REM SHEK'sLMS - Check Cloudflare Tunnel & System Status (Windows Batch Wrapper)
REM ==============================================================================
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "status-tunnel.ps1"
pause
