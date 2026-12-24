@echo off
title SAVER - Emergency Response System
cd /d "%~dp0"

echo ========================================================
echo   SAVER - Smart Ambulance & Vehicle Emergency Response
echo ========================================================
echo.

REM Check if Python is installed
where python >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Python was not found in PATH.
    echo Please install Python 3 or open index.html manually.
    pause
    exit /b 1
)

REM Check if port 8000 is already running
netstat -ano | findstr ":8000 " | findstr "LISTENING" >nul 2>nul
if not errorlevel 1 (
    echo [INFO] Local server is already running on http://localhost:8000
    echo [INFO] Opening browser...
    start "" "http://localhost:8000"
    timeout /t 2 >nul
    exit /b 0
)

echo [1/2] Starting local web server on http://localhost:8000 ...
start "SAVER Server (Keep Open)" /min cmd /c "cd /d ""%~dp0"" && python -m http.server 8000"

timeout /t 2 >nul

echo [2/2] Opening SAVER in your browser...
start "" "http://localhost:8000"

echo.
echo ========================================================
echo   DONE! SAVER is now open at: http://localhost:8000
echo   Keep the minimized "SAVER Server" window open while
echo   presenting. Close it when you are finished.
echo ========================================================
timeout /t 4 >nul
exit /b 0
