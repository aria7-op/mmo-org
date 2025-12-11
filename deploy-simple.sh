#!/bin/bash

# Simple deployment script using rsync pattern similar to user's example
# Deploys backend to: /home/mmo/domains/backend.mmo.org.af/public_html/backend

VPS_USER="root"
VPS_HOST="31.97.70.79"
VPS_TARGET="/home/mmo/domains/backend.mmo.org.af/public_html/backend"
LOCAL_SOURCE="/home/yosuf/Desktop/NGO/backend"

echo "Creating target directory on VPS..."
ssh ${VPS_USER}@${VPS_HOST} "mkdir -p ${VPS_TARGET} && chown -R mmo:mmo $(dirname ${VPS_TARGET})"

echo "Deploying backend files..."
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

echo "Deployment complete!"
echo ""
echo "Next steps:"
echo "1. SSH: ssh ${VPS_USER}@${VPS_HOST}"
echo "2. cd ${VPS_TARGET}"
echo "3. npm install --production"
echo "4. npm run migrate"
echo "5. Start with: npm start (or PM2/systemd)"
echo ""
echo "Note: .env file has been copied with PORT=6548"

