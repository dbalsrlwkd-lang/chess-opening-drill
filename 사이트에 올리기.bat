@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Publishing to GitHub Pages... (1-2 min)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File tools\publish.ps1
echo.
pause
