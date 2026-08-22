@echo off
echo Starting Enterprise Risk & Compliance Management System - Frontend...
cd /d "%~dp0Frontend"
npm run dev -- --host --port 5173
pause
