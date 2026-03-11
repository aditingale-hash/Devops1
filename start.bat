@echo off
REM Start AI DevOps Insights Application

echo.
echo ========================================
echo  AI DevOps Insights - Starting App
echo ========================================
echo.

REM Check Node.js installation
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found. Please install Node.js 18+
    exit /b 1
)

REM Kill any existing processes on ports 3001 and 5173
echo Cleaning up ports...
for /f "tokens=5" %%a in ('netstat -ano ^| find "3001"') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -ano ^| find "5173"') do (
    taskkill /PID %%a /F >nul 2>&1
)

timeout /t 2 /nobreak

REM Start the development stack
echo.
echo Starting Frontend (Port 5173) + Backend (Port 3001)...
echo.
npm run dev:full

