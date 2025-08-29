@echo off
echo 🏥 Hospital Management System - Windows Setup
echo ===========================================

REM Check Docker installation
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not running or installed
    echo    Please install and start Docker Desktop
    echo    Visit: https://docs.docker.com/desktop/windows/
    pause
    exit /b 1
)

echo ✅ Docker is running
echo.

REM Clean up existing containers
echo 🧹 Cleaning up existing containers...
docker-compose down --remove-orphans --volumes

REM Build and start services
echo 🔨 Building and starting all services...
docker-compose up --build -d

REM Wait for services
echo ⏳ Waiting for services to initialize...
timeout /t 30 /nobreak >nul

echo.
echo 🎉 Hospital Management System is now running!
echo.
echo 🌐 Access Points:
echo    📱 Frontend Application:   http://localhost:4200
echo    🏥 Patient Service API:    http://localhost:5001
echo    👨‍⚕️ Doctor Service API:     http://localhost:5003
echo    📅 Appointment Service API: http://localhost:5002
echo.
echo 🔧 To stop the system: docker-compose down
echo.
pause