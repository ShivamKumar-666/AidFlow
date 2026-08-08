@echo off
echo ========================================================
echo Stopping and removing AidFlow services...
echo ========================================================
echo.
docker-compose down
echo.
echo Closing any running Frontend servers...
taskkill /F /IM node.exe >nul 2>&1
echo.
echo ========================================================
echo AidFlow has been successfully stopped!
echo ========================================================
pause
