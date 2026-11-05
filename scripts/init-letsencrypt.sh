#!/bin/bash
# ==============================================================================
# SHEK'sLMS — Production SSL Certificate Bootstrap & Renewal Automation
# ==============================================================================
# Run on the VPS after DNS A records point to the VPS IP address:
#   chmod +x scripts/init-letsencrypt.sh
#   ./scripts/init-letsencrypt.sh
# ==============================================================================

set -e

DOMAINS=("shekslms.com" "www.shekslms.com")
EMAIL="shekannah2003@gmail.com"
COMPOSE_PROD="docker-compose.prod.yml"
COMPOSE_INIT="docker-compose.init.yml"

echo "===================================================================="
echo "  SHEK'sLMS SSL Certificate Bootstrap Utility"
echo "  Target Domains: ${DOMAINS[*]}"
echo "  Admin Email:    ${EMAIL}"
echo "===================================================================="

# 1. Ensure docker compose is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Error: Docker is not installed or not in PATH."
    exit 1
fi

echo "1. Starting services in HTTP bootstrap mode (using ${COMPOSE_INIT})..."
docker compose -f ${COMPOSE_PROD} -f ${COMPOSE_INIT} up -d nginx frontend backend mongodb

echo "2. Requesting Let's Encrypt SSL certificates from Certbot via ACME challenge..."
DOMAIN_ARGS=""
for d in "${DOMAINS[@]}"; do
    DOMAIN_ARGS="${DOMAIN_ARGS} -d ${d}"
done

docker compose -f ${COMPOSE_PROD} run --rm certbot certonly \
    --webroot -w /var/www/certbot \
    ${DOMAIN_ARGS} \
    --email "${EMAIL}" \
    --agree-tos \
    --no-eff-email \
    --force-renewal

echo "3. Switching Nginx to production HTTPS configuration..."
docker compose -f ${COMPOSE_PROD} up -d --force-recreate nginx certbot

echo "4. Reloading Nginx with full HTTPS, HTTP/2 & HSTS active..."
docker compose -f ${COMPOSE_PROD} exec nginx nginx -s reload || true

echo "===================================================================="
echo "✓ SSL Certificate Successfully Activated for ${DOMAINS[*]}!"
echo "✓ HTTPS Enforced on https://www.shekslms.com"
echo "===================================================================="
