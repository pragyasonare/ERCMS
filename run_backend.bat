@echo off
echo Starting Enterprise Risk & Compliance Management System - Backend API...
set "PATH=%LOCALAPPDATA%\Microsoft\dotnet;%USERPROFILE%\.dotnet\tools;%PATH%"
cd /d "%~dp0Backend"
dotnet run --urls=http://localhost:5000
pause
