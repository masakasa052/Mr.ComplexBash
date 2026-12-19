@echo off
cd /d "%~dp0.."
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" -m ui.server --open
) else (
  python -m ui.server --open
)
pause
