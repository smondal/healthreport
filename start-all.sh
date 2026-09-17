#!/bin/bash

echo "╔════════════════════════════════════════════════════════╗"
echo "║         RxAnalyze - Complete Application Startup         ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Kill any existing processes on our ports
lsof -ti:3000 | xargs kill -9 2>/dev/null || true
lsof -ti:3001 | xargs kill -9 2>/dev/null || true

echo "✓ Cleaned up ports 3000 and 3001"
echo ""

# Start Mock API Server
echo "Starting Mock API Server on port 3000..."
cd /Users/sandip/sandip/project/healthreport
node mock-api.js &
API_PID=$!
sleep 2
echo "✓ Mock API Server running (PID: $API_PID)"
echo ""

# Start Web App on port 3001
echo "Starting Web App on port 3001..."
cd /Users/sandip/sandip/project/healthreport/web
PORT=3001 npm run dev &
WEB_PID=$!
sleep 5
echo "✓ Web App running (PID: $WEB_PID)"
echo ""

echo "╔════════════════════════════════════════════════════════╗"
echo "║              🎉 System is Ready!                       ║"
echo "╠════════════════════════════════════════════════════════╣"
echo "║                                                        ║"
echo "║  🌐 WEB APP:    http://localhost:3001                 ║"
echo "║  🔌 API:        http://localhost:3000/api/v1          ║"
echo "║                                                        ║"
echo "║  Test Account:                                         ║"
echo "║    Email: test@example.com                            ║"
echo "║    Pass:  password123                                 ║"
echo "║                                                        ║"
echo "║  Quick Test:                                           ║"
echo "║    1. Visit http://localhost:3001                     ║"
echo "║    2. Click Sign Up                                    ║"
echo "║    3. Create account (any email/password)             ║"
echo "║    4. You'll be logged in to dashboard!               ║"
echo "║                                                        ║"
echo "║  Stop All Services:                                    ║"
echo "║    kill $API_PID $WEB_PID                             ║"
echo "║                                                        ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Keep script running
wait
