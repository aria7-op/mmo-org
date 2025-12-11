# PM2 Process Manager Guide for MMO Backend

## Quick Start

### Option 1: Using PM2 directly
```bash
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend
pm2 start app.js --name "mmo-backend" --env production
```

### Option 2: Using PM2 ecosystem file (Recommended)
```bash
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend
pm2 start ecosystem.config.js
```

## PM2 Commands

### Start Application
```bash
pm2 start app.js --name "mmo-backend"
```

### Start with specific port
```bash
PORT=6548 pm2 start app.js --name "mmo-backend"
```

### Stop Application
```bash
pm2 stop mmo-backend
```

### Restart Application
```bash
pm2 restart mmo-backend
```

### Reload Application (zero-downtime)
```bash
pm2 reload mmo-backend
```

### Delete Application from PM2
```bash
pm2 delete mmo-backend
```

### View Status
```bash
pm2 status
```

### View Logs
```bash
# All logs
pm2 logs mmo-backend

# Last 100 lines
pm2 logs mmo-backend --lines 100

# Real-time logs
pm2 logs mmo-backend --lines 0
```

### Monitor (Real-time dashboard)
```bash
pm2 monit
```

### Save PM2 Process List
```bash
pm2 save
```

### Setup PM2 to Start on System Boot
```bash
pm2 startup
# Follow the instructions shown, then:
pm2 save
```

## Complete Setup on VPS

```bash
# 1. Install PM2 globally
npm install -g pm2

# 2. Navigate to backend directory
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend

# 3. Start the application
pm2 start ecosystem.config.js

# 4. Save the process list
pm2 save

# 5. Setup auto-start on boot
pm2 startup
# Copy and run the command it shows (usually starts with sudo)

# 6. Verify it's running
pm2 status
pm2 logs mmo-backend
```

## Environment Variables

If you need to override environment variables:

```bash
# Start with custom port
PORT=6548 pm2 start app.js --name "mmo-backend"

# Or edit ecosystem.config.js and add to env section
```

## Useful PM2 Commands

```bash
# Restart all apps
pm2 restart all

# Stop all apps
pm2 stop all

# Delete all apps
pm2 delete all

# Show detailed info
pm2 show mmo-backend

# Flush logs
pm2 flush

# Reset restart counter
pm2 reset mmo-backend
```

## Troubleshooting

### Check if PM2 is running
```bash
pm2 ping
```

### View all processes
```bash
pm2 list
```

### View process info
```bash
pm2 info mmo-backend
```

### Restart with updated code
```bash
pm2 restart mmo-backend --update-env
```


