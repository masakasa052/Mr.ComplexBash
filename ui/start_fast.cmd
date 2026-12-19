@echo off
cd /d "%~dp0.."
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" -m ui.server --resident --timings --open
) else (
  python -m ui.server --resident --timings --open
)
pause
