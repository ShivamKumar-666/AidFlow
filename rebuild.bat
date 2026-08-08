@echo off
echo ========================================================
echo Rebuilding and Starting AidFlow...
echo (Use this on a new computer or after modifying requirements)
echo ========================================================
echo.
docker-compose up -d --build
echo.
echo Starting React Frontend...
start cmd /k "cd frontend && npm install && npm run dev"
echo.
echo ========================================================
echo AidFlow is now running!
echo.
echo Services:
echo - Frontend: http://localhost:5173 (Started in a new window)
echo - Backend API: http://localhost:8000
echo - Qdrant DB: http://localhost:6333
echo.
echo To completely stop everything, double-click stop.bat
echo ========================================================
pause
