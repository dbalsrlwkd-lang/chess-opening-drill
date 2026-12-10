@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Publishing to GitHub Pages... (1-2 min)
echo.
powershell -NoProfile -ExecutionPolicy Bypass -Command "& .\tools\publish.ps1 'Rating bots 400-2200, persona and opening bots, move effects and sounds' 2>&1 | Tee-Object -FilePath ..\publish-log.txt"
echo.
pause
