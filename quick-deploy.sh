#!/bin/bash

# Quick deployment script for VPS
echo "🚀 Museum Backend - Quick Deploy Script"
echo "========================================"

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp env.example .env
    echo "⚠️  IMPORTANT: Edit .env file with your production values!"
    echo "   - Change MONGO_ROOT_PASSWORD"
    echo "   - Change JWT_SECRET"
    echo "   - Verify CORS_ORIGIN"
    echo ""
    echo "Press Enter when you've updated .env file..."
    read
fi

# Create directories
echo "📁 Creating directories..."
mkdir -p includes/images
mkdir -p db
mkdir -p logs

# Set permissions
echo "🔐 Setting permissions..."
chmod 755 includes/images
chmod 755 db
chmod 755 logs

# Deploy with Docker Compose
echo "🐳 Starting Docker containers..."
docker-compose up --build -d

# Wait a moment
echo "⏳ Waiting for services to start..."
sleep 15

# Check status
echo "📊 Service Status:"
docker-compose ps

echo ""
echo "✅ Deployment Complete!"
echo "🌐 Backend URL: http://31.97.70.79:2023"
echo "🔍 Health Check: http://31.97.70.79:2023/api/health"
echo ""
echo "📋 Useful Commands:"
echo "   View logs: docker-compose logs -f"
echo "   Stop: docker-compose down"
echo "   Restart: docker-compose restart"