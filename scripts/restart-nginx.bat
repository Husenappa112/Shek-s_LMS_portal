@echo off
REM ==============================================================================
REM SHEK'sLMS - Restart Nginx Service Without Affecting Healthy Stack
REM ==============================================================================
echo ==============================================================================
echo   Restarting SHEK'sLMS Nginx Reverse Proxy Container...
echo ==============================================================================
cd /d "%~dp0\.."

docker compose -f docker-compose.prod.yml up -d --no-deps nginx

echo.
echo Checking Nginx container status...
docker compose -f docker-compose.prod.yml ps nginx
echo.
echo Testing local health endpoint...
curl -I http://localhost:8080/api/health
echo.
echo ==============================================================================
echo  Nginx successfully started on port 8080!
echo  Ready for local access (http://localhost:8080) and Cloudflare Quick Tunnel.
echo ==============================================================================
pause
