@echo off
REM ==============================================================================
REM SHEK'sLMS - Unregister Windows Task Scheduler Task (Batch Wrapper)
REM ==============================================================================
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "unregister-task.ps1"
pause
