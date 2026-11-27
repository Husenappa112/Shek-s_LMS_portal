@echo off
REM ==============================================================================
REM SHEK'sLMS - Register Windows Task Scheduler Task (Batch Wrapper)
REM ==============================================================================
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "register-task.ps1"
pause
