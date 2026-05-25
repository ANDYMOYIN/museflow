@echo off
title MuseFlow
echo.
echo   MuseFlow - AI Music Agent
echo.
echo [1/3] Starting backend...
start "MuseFlow-Backend" cmd /c "cd /d C:\Users\52649\claudio && python server.py"
timeout /t 3 /nobreak >nul
echo [2/3] Starting frontend...
start "MuseFlow-Frontend" cmd /c "cd /d C:\Users\52649\claudio\museflow && npm run dev"
timeout /t 6 /nobreak >nul
echo [3/3] Opening browser...
start http://localhost:5173
echo.
echo Done. Close the two terminal windows to stop.
pause
