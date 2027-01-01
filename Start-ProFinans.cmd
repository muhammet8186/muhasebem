@echo off
setlocal
cd /d "%~dp0"
if not exist "%~dp0Start-ProFinans.ps1" (
    echo Start-ProFinans.ps1 dosyasi bulunamadi.
    pause
    exit /b 1
)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-ProFinans.ps1"
