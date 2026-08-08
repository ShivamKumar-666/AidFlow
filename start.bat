@echo off
echo ========================================================
echo Starting AidFlow (Frontend, Backend, and Databases)...
echo ========================================================
echo.
docker-compose up -d
echo.
echo Running Database Migrations (Checking for updates)...
docker-compose exec -T web python manage.py migrate
echo.
echo Starting React Frontend...
start cmd /k "cd frontend && npm run dev"
echo.
echo ========================================================
echo AidFlow is now running!
echo.
echo Services:
echo - Frontend: http://localhost:5173 (Started in a new window)
echo - Backend API: http://localhost:8000
echo - Qdrant DB: http://localhost:6333
echo.
echo To view Backend logs, run: docker-compose logs -f
echo To completely stop everything, double-click stop.bat and close the frontend window.
echo ========================================================
pause
