#!/bin/bash

# Deployment script for MMO Backend to VPS
# Target: /home/mmo/domains/backend.mmo.org.af/public_html/backend

set -e  # Exit on error

# Configuration
VPS_USER="root"
VPS_HOST="31.97.70.79"
VPS_TARGET_DIR="/home/mmo/domains/backend.mmo.org.af/public_html/backend"
LOCAL_BACKEND_DIR="/home/yosuf/Desktop/NGO/backend"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}=== MMO Backend Deployment Script ===${NC}"
echo ""

# Check if rsync is available
if ! command -v rsync &> /dev/null; then
    echo -e "${RED}Error: rsync is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if backend directory exists locally
if [ ! -d "$LOCAL_BACKEND_DIR" ]; then
    echo -e "${RED}Error: Backend directory not found at $LOCAL_BACKEND_DIR${NC}"
    exit 1
fi

echo -e "${YELLOW}Step 1: Creating target directory on VPS...${NC}"
ssh ${VPS_USER}@${VPS_HOST} "mkdir -p ${VPS_TARGET_DIR} && chown -R mmo:mmo ${VPS_TARGET_DIR}"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Directory created successfully${NC}"
else
    echo -e "${RED}✗ Failed to create directory${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 2: Copying backend files to VPS...${NC}"
echo "Source: $LOCAL_BACKEND_DIR"
echo "Target: ${VPS_USER}@${VPS_HOST}:${VPS_TARGET_DIR}"
echo ""

# Exclude node_modules, package-lock.json, logs, and other unnecessary files
rsync -av --progress \
    --exclude 'node_modules' \
    --exclude 'package-lock.json' \
    --exclude '.git' \
    --exclude 'logs' \
    --exclude '*.log' \
    --exclude '.env' \
    --exclude 'includes/images' \
    --exclude 'includes/audios' \
    --exclude 'db/*.json' \
    --exclude 'reports' \
    --exclude '*.code-workspace' \
    --exclude '.DS_Store' \
    --exclude 'test-*.sh' \
    --exclude 'test-*.js' \
    "${LOCAL_BACKEND_DIR}/" \
    ${VPS_USER}@${VPS_HOST}:${VPS_TARGET_DIR}/

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Files copied successfully${NC}"
else
    echo -e "${RED}✗ Failed to copy files${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 3: Setting up directory permissions...${NC}"
ssh ${VPS_USER}@${VPS_HOST} "
    cd ${VPS_TARGET_DIR} && \
    chown -R mmo:mmo . && \
    chmod +x *.sh 2>/dev/null || true && \
    mkdir -p includes/images includes/audios logs && \
    chmod 755 includes/images includes/audios logs
"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Permissions set successfully${NC}"
else
    echo -e "${RED}✗ Failed to set permissions${NC}"
    exit 1
fi

echo ""
echo -e "${YELLOW}Step 4: Checking Node.js and npm on VPS...${NC}"
ssh ${VPS_USER}@${VPS_HOST} "
    if command -v node &> /dev/null; then
        echo 'Node.js version: \$(node --version)'
    else
        echo 'Warning: Node.js not found. Please install Node.js.'
    fi
    if command -v npm &> /dev/null; then
        echo 'npm version: \$(npm --version)'
    else
        echo 'Warning: npm not found. Please install npm.'
    fi
"

echo ""
echo -e "${YELLOW}Step 5: Installing dependencies on VPS...${NC}"
ssh ${VPS_USER}@${VPS_HOST} "
    cd ${VPS_TARGET_DIR} && \
    if [ -f package.json ]; then
        npm install --production
    else
        echo 'Warning: package.json not found'
    fi
"

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✓ Dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠ Dependencies installation had issues (this is okay if already installed)${NC}"
fi

echo ""
echo -e "${GREEN}=== Deployment Complete ===${NC}"
echo ""
echo "Next steps:"
echo "1. SSH into the VPS: ssh ${VPS_USER}@${VPS_HOST}"
echo "2. Navigate to: cd ${VPS_TARGET_DIR}"
echo "3. Copy env.example to .env: cp env.example .env"
echo "4. Edit .env file with your production settings"
echo "5. Set up MongoDB connection"
echo "6. Run database migration: npm run migrate"
echo "7. Start the application: npm start (or use PM2/systemd)"
echo ""
echo -e "${YELLOW}Note: Make sure to configure:${NC}"
echo "  - MongoDB connection string"
echo "  - JWT_SECRET"
echo "  - CORS_ORIGIN"
echo "  - Stripe keys (if using)"
echo "  - Other environment variables"

