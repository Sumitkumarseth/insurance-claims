#!/bin/bash

# Insurance Claims Agent - Setup Script
# This script automates the installation and setup process

echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║   🛡️  Insurance Claims Processing Agent                   ║"
echo "║        Automated Setup Script                             ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    echo "   Visit: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "✅ npm version: $(npm -v)"

# Check if MongoDB is running (optional)
if command -v mongod &> /dev/null; then
    echo "✅ MongoDB is installed"
else
    echo "⚠️  MongoDB is not installed locally"
    echo "   You can use MongoDB Atlas instead"
    echo "   Visit: https://www.mongodb.com/cloud/atlas"
fi

echo ""
echo "📦 Installing backend dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo "✅ Backend dependencies installed"
echo ""

echo "📦 Installing frontend dependencies..."
cd client
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

cd ..
echo "✅ Frontend dependencies installed"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    echo "✅ .env file created"
    echo "⚠️  Please update .env with your configuration"
else
    echo "✅ .env file already exists"
fi

# Create necessary directories
echo "📁 Creating directories..."
mkdir -p uploads
mkdir -p logs
echo "✅ Directories created"

echo ""
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║   ✅ Setup completed successfully!                        ║"
echo "║                                                            ║"
echo "║   Next steps:                                             ║"
echo "║   1. Update .env with your MongoDB URI and JWT secret     ║"
echo "║   2. Start MongoDB (if using local installation)          ║"
echo "║   3. Run: npm run dev (backend)                           ║"
echo "║   4. Run: cd client && npm start (frontend)               ║"
echo "║                                                            ║"
echo "║   Or use: npm run dev-full (to run both)                  ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
