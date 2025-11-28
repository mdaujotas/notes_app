#!/bin/zsh

# Cleanup Script - Removes old dependencies and reinstalls fresh

echo "🧹 Cleaning up old dependencies..."

# Stop any running servers
if [ -f backend.pid ]; then
    kill $(cat backend.pid) 2>/dev/null || true
    rm -f backend.pid
fi

# Remove old node_modules and package-lock.json
echo "Removing backend node_modules..."
rm -rf backend/node_modules backend/package-lock.json

echo "Removing frontend node_modules..."
rm -rf frontend/node_modules frontend/package-lock.json

# Remove old ESLint config files (replaced with flat config)
echo "Removing old config files..."
rm -f backend/.eslintrc.js backend/.eslintrc.json
rm -f frontend/.eslintrc.js frontend/.eslintrc.json frontend/.eslintrc.cjs

echo "✓ Cleanup complete!"
echo ""
echo "Run ./start.sh to reinstall dependencies and start the app"
