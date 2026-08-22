@echo off
echo Starting RCMS Full-Stack System (Backend & Frontend)...
start "RCMS Backend API" cmd /k "%~dp0run_backend.bat"
timeout /t 3 /nobreak >nul
start "RCMS React Frontend" cmd /k "%~dp0run_frontend.bat"
echo Services launching! Open http://localhost:5173 in your browser.
