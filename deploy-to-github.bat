@echo off
setlocal
cd /d "%~dp0"
if exist "%~dp0deploy-to-github.exe" (
  start "" "%~dp0deploy-to-github.exe" %*
  exit /b
)
start "" pythonw.exe "%~dp0deploy-to-github.py" %*
exit /b
