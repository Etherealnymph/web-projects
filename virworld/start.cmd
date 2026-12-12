@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required to start Virworld.
  pause
  exit /b 1
)
node "%~dp0serve.mjs" 4173 --open
if errorlevel 1 pause
