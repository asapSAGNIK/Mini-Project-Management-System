@echo off
REM Multi-Tenant Project Management System Setup Script for Windows
REM This script sets up the development environment for the project

echo 🚀 Setting up Multi-Tenant Project Management System...

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ✗ Python is required but not installed.
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ✗ Node.js is required but not installed.
    exit /b 1
)

echo ✓ Prerequisites check completed

REM Backend Setup
echo 📦 Setting up backend...

cd backend

REM Create virtual environment
if not exist "venv" (
    python -m venv venv
    echo ✓ Virtual environment created
)

REM Activate virtual environment and install dependencies
call venv\Scripts\activate.bat
pip install -r requirements.txt
echo ✓ Python dependencies installed

REM Create .env file if it doesn't exist
if not exist ".env" (
    copy .env.example .env
    echo ✓ Environment file created (.env)
    echo ⚠ Please update .env with your database credentials
)

REM Run Django migrations
python manage.py makemigrations
python manage.py migrate
echo ✓ Database migrations completed

REM Create sample data
python manage.py create_sample_data
echo ✓ Sample data created

REM Ask about superuser creation
set /p create_superuser="Do you want to create a superuser? (y/n): "
if /i "%create_superuser%"=="y" (
    python manage.py createsuperuser
)

cd ..

REM Frontend Setup
echo 📦 Setting up frontend...

cd frontend

REM Install Node.js dependencies
npm install
echo ✓ Node.js dependencies installed

cd ..

echo ✓ Setup completed successfully!

echo.
echo 🎉 Setup Complete!
echo.
echo To start the development servers:
echo.
echo Backend:
echo   cd backend
echo   venv\Scripts\activate
echo   python manage.py runserver
echo.
echo Frontend:
echo   cd frontend
echo   npm run dev
echo.
echo Access the application:
echo   Frontend: http://localhost:3000
echo   Backend API: http://localhost:8000/graphql/
echo   Admin Panel: http://localhost:8000/admin/
echo.
echo Sample organizations:
echo   - acme-corp (Acme Corporation)
echo   - techstart (TechStart Inc)
echo.

pause
