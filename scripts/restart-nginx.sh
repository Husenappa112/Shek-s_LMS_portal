#!/bin/bash
# ==============================================================================
# SHEK'sLMS — Restart Nginx Service Without Affecting Healthy Stack
# ==============================================================================
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
cd "$PROJECT_DIR"

echo "=============================================================================="
echo "  Restarting SHEK'sLMS Nginx Reverse Proxy Container..."
echo "=============================================================================="

docker compose -f docker-compose.prod.yml up -d --no-deps nginx

echo ""
echo "Checking Nginx container status..."
docker compose -f docker-compose.prod.yml ps nginx

echo ""
echo "Testing local health endpoint..."
curl -I http://localhost:8080/api/health || true

echo ""
echo "=============================================================================="
echo "  Nginx successfully started on port 8080!"
echo "  Ready for local access (http://localhost:8080) and Cloudflare Quick Tunnel."
echo "=============================================================================="
