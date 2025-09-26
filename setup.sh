#!/bin/bash

# Multi-Tenant Project Management System Setup Script
# This script sets up the development environment for the project

set -e

echo "🚀 Setting up Multi-Tenant Project Management System..."

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✓${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    print_error "Python 3 is required but not installed."
    exit 1
fi

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is required but not installed."
    exit 1
fi

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL is not installed. Please install PostgreSQL 12+ and create a database."
fi

print_status "Prerequisites check completed"

# Backend Setup
echo "📦 Setting up backend..."

cd backend

# Create virtual environment
if [ ! -d "venv" ]; then
    python3 -m venv venv
    print_status "Virtual environment created"
fi

# Activate virtual environment
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
print_status "Python dependencies installed"

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    cp .env.example .env
    print_status "Environment file created (.env)"
    print_warning "Please update .env with your database credentials"
fi

# Run Django migrations
python manage.py makemigrations
python manage.py migrate
print_status "Database migrations completed"

# Create sample data
python manage.py create_sample_data
print_status "Sample data created"

# Create superuser (optional)
echo "Do you want to create a superuser? (y/n)"
read -r response
if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
    python manage.py createsuperuser
fi

cd ..

# Frontend Setup
echo "📦 Setting up frontend..."

cd frontend

# Install Node.js dependencies
npm install
print_status "Node.js dependencies installed"

cd ..

print_status "Setup completed successfully!"

echo ""
echo "🎉 Setup Complete!"
echo ""
echo "To start the development servers:"
echo ""
echo "Backend:"
echo "  cd backend"
echo "  source venv/bin/activate  # On Windows: venv\\Scripts\\activate"
echo "  python manage.py runserver"
echo ""
echo "Frontend:"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "Access the application:"
echo "  Frontend: http://localhost:3000"
echo "  Backend API: http://localhost:8000/graphql/"
echo "  Admin Panel: http://localhost:8000/admin/"
echo ""
echo "Sample organizations:"
echo "  - acme-corp (Acme Corporation)"
echo "  - techstart (TechStart Inc)"
echo ""
