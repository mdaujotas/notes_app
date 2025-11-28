#!/bin/zsh

# Notes Application Startup Script
# This script sets up and runs both the backend and frontend servers

set -e  # Exit on any error

echo "Starting Notes Application..."
echo ""



# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored messages
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js >= 18.0.0"
    exit 1
fi

print_success "Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed. Please install npm >= 9.0.0"
    exit 1
fi

print_success "npm found: $(npm --version)"

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    print_error "PostgreSQL is not installed. Please install PostgreSQL."
    exit 1
fi

print_success "PostgreSQL found"

# Check if PostgreSQL is running
if ! pg_isready -q; then
    print_error "PostgreSQL is not running. Please start PostgreSQL."
    print_info "On macOS with Homebrew: brew services start postgresql@14"
    print_info "On Linux: sudo systemctl start postgresql"
    exit 1
fi

print_success "PostgreSQL is running"

# Database setup
DB_NAME="notes_app"
DB_USER="${DB_USER:-postgres}"
DB_PASSWORD="${DB_PASSWORD:-postgres}"

print_info "Setting up database: $DB_NAME"

# Create database if it doesn't exist
if ! psql -U "$DB_USER" -lqt | cut -d \| -f 1 | grep -qw "$DB_NAME"; then
    createdb -U "$DB_USER" "$DB_NAME" 2>/dev/null || true
    print_success "Database created: $DB_NAME"
else
    print_success "Database already exists: $DB_NAME"
fi

echo ""
print_info "Setting up Backend..."
echo ""

# Navigate to backend directory
cd backend

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    cp .env.example .env
    print_success "Created .env file from .env.example"
else
    print_success ".env file already exists"
fi

# Install backend dependencies
if [ ! -d "node_modules" ]; then
    print_info "Installing backend dependencies..."
    npm install
    print_success "Backend dependencies installed"
else
    print_success "Backend dependencies already installed"
fi

# Start backend server in background
print_info "Starting backend server on port 3000..."
npm run start:dev > ../backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > ../backend.pid
print_success "Backend server started (PID: $BACKEND_PID)"

cd ..

echo ""
print_info "Setting up Frontend..."
echo ""

# Navigate to frontend directory
cd frontend

# Install frontend dependencies
if [ ! -d "node_modules" ]; then
    print_info "Installing frontend dependencies..."
    npm install
    print_success "Frontend dependencies installed"
else
    print_success "Frontend dependencies already installed"
fi

# Start frontend server
print_info "Starting frontend development server on port 5173..."
echo ""
print_success "Backend is running at: http://localhost:3000/api"
print_success "Frontend is running at: http://localhost:5173"
echo ""
print_info "Press Ctrl+C to stop all servers"
echo ""

# Trap Ctrl+C to cleanup
trap 'echo ""; print_info "Stopping servers..."; kill $BACKEND_PID 2>/dev/null; rm -f ../backend.pid; print_success "Servers stopped"; exit 0' INT

# Start frontend (this will run in foreground)
npm run dev

# Cleanup on exit
kill $BACKEND_PID 2>/dev/null || true
rm -f ../backend.pid
