#!/bin/bash

echo "=== Checking Backend Status ==="
echo ""

# Check if backend process is running
echo "1. Checking if backend process is running:"
if command -v pm2 &> /dev/null; then
    pm2 list
    echo ""
    echo "PM2 logs (last 50 lines):"
    pm2 logs museum --lines 50 --nostream
elif command -v docker-compose &> /dev/null; then
    docker-compose ps
    echo ""
    echo "Docker logs:"
    docker-compose logs --tail=50 museum
else
    ps aux | grep node | grep -v grep
fi

echo ""
echo "=== Checking Backend Port ==="
netstat -tuln | grep -E ":(5000|3000|2024)" || echo "Backend port not listening"

echo ""
echo "=== Checking Nginx Status ==="
systemctl status nginx | head -20

echo ""
echo "=== Checking Recent Errors ==="
if [ -f /var/log/nginx/error.log ]; then
    echo "Nginx errors (last 20 lines):"
    tail -20 /var/log/nginx/error.log
fi

