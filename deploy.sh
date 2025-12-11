#!/bin/bash

# Museum Backend Deployment Script
echo "🚀 Starting Museum Backend Deployment..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp env.example .env
    echo "⚠️  Please edit .env file with your production values before continuing!"
    echo "Press Enter when you're ready to continue..."
    read
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p includes/images
mkdir -p db
mkdir -p logs

# Set proper permissions
echo "🔐 Setting proper permissions..."
chmod 755 includes/images
chmod 755 db
chmod 755 logs

# Stop existing containers
echo "🛑 Stopping existing containers..."
docker-compose down

# Remove old images (optional)
echo "🧹 Cleaning up old images..."
docker system prune -f

# Build and start containers
echo "🔨 Building and starting containers..."
docker-compose up --build -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 30

# Check if services are running
echo "🔍 Checking service status..."
docker-compose ps

# Show logs
echo "📋 Recent logs:"
docker-compose logs --tail=20

echo "✅ Deployment completed!"
echo "🌐 Backend should be available at: http://31.97.70.79:2023"
echo "📊 Check logs with: docker-compose logs -f"
echo "🛑 Stop services with: docker-compose down"