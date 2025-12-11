#!/bin/bash

# Setup script for backend encryption configuration
# This script creates/updates the .env file with encryption settings

BACKEND_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ENV_FILE="$BACKEND_DIR/.env"
ENV_EXAMPLE="$BACKEND_DIR/env.example"

echo "=================================="
echo "Backend Encryption Setup"
echo "=================================="
echo ""

# Check if .env file exists
if [ -f "$ENV_FILE" ]; then
    echo "✓ Found existing .env file"
    
    # Check if encryption key already exists
    if grep -q "ENCRYPTION_KEY=" "$ENV_FILE"; then
        echo "⚠️  Encryption key already exists in .env file"
        echo ""
        read -p "Do you want to update it? (y/n): " -n 1 -r
        echo ""
        if [[ ! $REPLY =~ ^[Yy]$ ]]; then
            echo "Skipping encryption key update"
            exit 0
        fi
        
        # Remove old encryption settings
        sed -i '/^ENCRYPTION_KEY=/d' "$ENV_FILE"
        sed -i '/^ENABLE_ENCRYPTION=/d' "$ENV_FILE"
        sed -i '/^# API Encryption Configuration/d' "$ENV_FILE"
    fi
else
    echo "❌ .env file not found!"
    echo "Please create a .env file first or copy from env.example"
    exit 1
fi

echo ""
echo "Adding encryption configuration..."

# Add encryption settings
cat >> "$ENV_FILE" << 'EOF'

# API Encryption Configuration
ENCRYPTION_KEY=8623a8f790e8bbefcd522689819a7c1816599019e25eff3a7f054605baa6720f
ENABLE_ENCRYPTION=true
EOF

echo ""
echo "=================================="
echo "✅ Setup Complete!"
echo "=================================="
echo ""
echo "Encryption settings have been added to .env file"
echo ""
echo "Key: 8623a8f790e8bbefcd522689819a7c1816599019e25eff3a7f054605baa6720f"
echo "Status: ENABLED"
echo ""
echo "Next steps:"
echo "1. Verify the key matches your admin panel .env file"
echo "2. Restart the backend server"
echo ""
echo "=================================="

