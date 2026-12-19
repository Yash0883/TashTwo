#!/bin/zsh
# ResumeForge - Start both backend and frontend

ROOT="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Starting ResumeForge..."

# Start backend
echo "Starting FastAPI backend on http://localhost:8000"
cd "$ROOT/backend"
source venv/bin/activate
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

# Start frontend
echo "Starting React frontend on http://localhost:5173"
cd "$ROOT/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ ResumeForge is running!"
echo "   Frontend: http://localhost:5173"
echo "   Backend:  http://localhost:8000"
echo ""
echo "Press Ctrl+C to stop both servers."

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; echo 'Stopped.'" EXIT INT TERM
wait
