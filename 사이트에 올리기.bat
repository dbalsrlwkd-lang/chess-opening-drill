@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Build, check and publish to GitHub Pages (runs tools\publish.ps1). Log goes to ..\publish-log.txt
powershell -NoProfile -ExecutionPolicy Bypass -File tools\publish.ps1 "Add deviation drills, middlegame plans, weak-spot review, position quiz, settings tab, bottom nav" > "..\publish-log.txt" 2>&1
echo exit=%ERRORLEVEL% >> "..\publish-log.txt"
type "..\publish-log.txt"
echo.
pause
