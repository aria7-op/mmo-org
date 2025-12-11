# VPS Deployment Guide for MMO Backend

## Target Location
```
/home/mmo/domains/backend.mmo.org.af/public_html/backend
```

## Prerequisites
- SSH access to VPS (root@31.97.70.79)
- rsync installed on local machine
- Node.js and npm installed on VPS

## Quick Deployment

### Option 1: Using the Deployment Script

```bash
cd /home/yosuf/Desktop/NGO/backend
./deploy-to-vps.sh
```

### Option 2: Manual Deployment

#### Step 1: Create Directory on VPS
```bash
ssh root@31.97.70.79 "mkdir -p /home/mmo/domains/backend.mmo.org.af/public_html/backend && chown -R mmo:mmo /home/mmo/domains/backend.mmo.org.af/public_html/backend"
```

#### Step 2: Copy Files to VPS
```bash
cd /home/yosuf/Desktop/NGO/backend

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
    ./ \
    root@31.97.70.79:/home/mmo/domains/backend.mmo.org.af/public_html/backend/
```

#### Step 3: Set Permissions
```bash
ssh root@31.97.70.79 "
    cd /home/mmo/domains/backend.mmo.org.af/public_html/backend && \
    chown -R mmo:mmo . && \
    chmod +x *.sh 2>/dev/null || true && \
    mkdir -p includes/images includes/audios logs && \
    chmod 755 includes/images includes/audios logs
"
```

#### Step 4: Install Dependencies
```bash
ssh root@31.97.70.79 "
    cd /home/mmo/domains/backend.mmo.org.af/public_html/backend && \
    npm install --production
"
```

## Post-Deployment Setup

### 1. Environment Configuration
```bash
ssh root@31.97.70.79
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend
cp env.example .env
nano .env  # Edit with production values
```

### 2. Required Environment Variables
```env
NODE_ENV=production
PORT=5000
MONGO_ROOT_USERNAME=admin
MONGO_ROOT_PASSWORD=YOUR_STRONG_PASSWORD
MONGO_DATABASE=mmodb
MONGODB_URI=mongodb://admin:YOUR_STRONG_PASSWORD@localhost:27017/mmodb?authSource=admin
JWT_SECRET=YOUR_SUPER_SECRET_JWT_KEY_CHANGE_THIS
CORS_ORIGIN=https://mmo.org.af
ADMIN_EMAIL=admin@mmo.org.af
ADMIN_PASSWORD=YOUR_ADMIN_PASSWORD
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
```

### 3. Database Setup
```bash
# Run migration script
npm run migrate

# Or manually create admin user
node scripts/create-admin-ngo.js
```

### 4. Start Application

#### Using PM2 (Recommended)
```bash
npm install -g pm2
pm2 start app.js --name mmo-backend
pm2 save
pm2 startup  # Follow instructions to enable auto-start
```

#### Using systemd
Create `/etc/systemd/system/mmo-backend.service`:
```ini
[Unit]
Description=MMO Backend API
After=network.target mongodb.service

[Service]
Type=simple
User=mmo
WorkingDirectory=/home/mmo/domains/backend.mmo.org.af/public_html/backend
Environment=NODE_ENV=production
ExecStart=/usr/bin/node app.js
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Then:
```bash
sudo systemctl daemon-reload
sudo systemctl enable mmo-backend
sudo systemctl start mmo-backend
sudo systemctl status mmo-backend
```

#### Using nodemon (Development)
```bash
npm start
```

## Nginx Configuration

If using Nginx as reverse proxy, configure:

```nginx
server {
    listen 80;
    server_name backend.mmo.org.af;

    location /bck {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    location /includes {
        alias /home/mmo/domains/backend.mmo.org.af/public_html/backend/includes;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

## File Structure on VPS

```
/home/mmo/domains/backend.mmo.org.af/public_html/backend/
├── app.js
├── package.json
├── .env
├── config/
├── controllers/
├── middleware/
├── models/
├── routes/
├── scripts/
├── utils/
├── includes/
│   ├── images/
│   └── audios/
├── logs/
└── node_modules/
```

## Troubleshooting

### Check Application Logs
```bash
# PM2 logs
pm2 logs mmo-backend

# systemd logs
sudo journalctl -u mmo-backend -f

# Application logs
tail -f /home/mmo/domains/backend.mmo.org.af/public_html/backend/logs/*.log
```

### Check MongoDB Connection
```bash
mongo -u admin -p YOUR_PASSWORD --authenticationDatabase admin
use mmodb
show collections
```

### Restart Application
```bash
# PM2
pm2 restart mmo-backend

# systemd
sudo systemctl restart mmo-backend
```

## Security Checklist

- [ ] Change all default passwords
- [ ] Set strong JWT_SECRET
- [ ] Configure firewall (allow only port 5000 from localhost)
- [ ] Set up SSL/TLS certificates
- [ ] Enable rate limiting
- [ ] Configure CORS properly
- [ ] Set up log rotation
- [ ] Enable MongoDB authentication
- [ ] Restrict file permissions
- [ ] Set up monitoring and alerts

## Backup Strategy

```bash
# Backup MongoDB
mongodump --uri="mongodb://admin:PASSWORD@localhost:27017/mmodb?authSource=admin" --out=/backup/mongodb/$(date +%Y%m%d)

# Backup application files
tar -czf /backup/app/backend-$(date +%Y%m%d).tar.gz /home/mmo/domains/backend.mmo.org.af/public_html/backend
```

