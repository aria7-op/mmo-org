#!/bin/bash

# Fix deployment - clean up wrong directory structure and redeploy correctly

VPS_USER="root"
VPS_HOST="31.97.70.79"
VPS_TARGET="/home/mmo/domains/backend.mmo.org.af/public_html/backend"
LOCAL_SOURCE="/home/yosuf/Desktop/NGO/backend"

echo "Cleaning up incorrect directory structure on VPS..."
ssh ${VPS_USER}@${VPS_HOST} "
    # Remove the incorrectly nested directory
    rm -rf ${VPS_TARGET}/home
    # Ensure target directory exists and is clean
    mkdir -p ${VPS_TARGET}
    chown -R mmo:mmo ${VPS_TARGET}
"

echo "Deploying backend files correctly..."
rsync -av --progress \
    --exclude 'node_modules' \
    --exclude 'package-lock.json' \
    --exclude '.git' \
    --exclude 'logs/*' \
    --exclude '*.log' \
    --exclude 'includes/images/*' \
    --exclude 'includes/audios/*' \
    --exclude 'db/*.json' \
    --exclude 'reports' \
    --exclude '*.code-workspace' \
    --exclude '.DS_Store' \
    --exclude 'test-*.sh' \
    --exclude 'test-*.js' \
    "${LOCAL_SOURCE}/" \
    ${VPS_USER}@${VPS_HOST}:${VPS_TARGET}/

# Copy .env file if it exists
if [ -f "${LOCAL_SOURCE}/.env" ]; then
    echo "Copying .env file..."
    scp "${LOCAL_SOURCE}/.env" ${VPS_USER}@${VPS_HOST}:${VPS_TARGET}/.env
    echo "✓ .env file copied"
else
    echo "⚠ .env file not found locally, copying env.example as .env"
    scp "${LOCAL_SOURCE}/env.example" ${VPS_USER}@${VPS_HOST}:${VPS_TARGET}/.env
fi

echo "Setting permissions..."
ssh ${VPS_USER}@${VPS_HOST} "
    cd ${VPS_TARGET} && \
    chown -R mmo:mmo . && \
    mkdir -p includes/images includes/audios logs && \
    chmod 755 includes/images includes/audios logs
"

echo ""
echo "=== Deployment Fixed ==="
echo ""
echo "Next steps on VPS:"
echo "1. Install Node.js and npm:"
echo "   curl -fsSL https://deb.nodesource.com/setup_18.x | bash -"
echo "   apt-get install -y nodejs"
echo ""
echo "2. Or use apt:"
echo "   apt update && apt install -y npm"
echo ""
echo "3. Then:"
echo "   cd ${VPS_TARGET}"
echo "   npm install --production"
echo "   npm run migrate"
echo "   npm start"


