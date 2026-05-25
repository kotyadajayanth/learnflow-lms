#!/bin/bash
echo "⚡ Starting LearnFlow LMS..."
echo ""

# Start backend
echo "🔧 Starting Backend API (port 5000)..."
cd backend && node server.js &
BACKEND_PID=$!

sleep 2

# Start frontend
echo "🌐 Starting Frontend (port 3000)..."
cd ../frontend && npm start &
FRONTEND_PID=$!

echo ""
echo "✅ LearnFlow is running!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "Demo Accounts:"
echo "   Student:    student@learnflow.com / student123"
echo "   Instructor: instructor@learnflow.com / instructor123"
echo "   Admin:      admin@learnflow.com / admin123"
echo ""
echo "Press Ctrl+C to stop all servers"

wait $BACKEND_PID $FRONTEND_PID
