# NGO Backend Deployment Guide

## Quick Deployment on VPS

### Prerequisites
- Docker and Docker Compose installed on your VPS
- SSH access to your VPS

### Step 1: Upload Backend to VPS

1. **Compress the backend folder:**
   ```bash
   cd /path/to/NGO
   tar -czf ngo-backend.tar.gz backend/
   ```

2. **Upload to VPS:**
   ```bash
   scp museum-backend.tar.gz root@31.97.70.79:/root/
   ```

3. **SSH into VPS:**
   ```bash
   ssh root@31.97.70.79
   ```

4. **Extract and setup:**
   ```bash
   cd /root
   tar -xzf museum-backend.tar.gz
   cd backend
   ```

### Step 2: Configure Environment

1. **Edit environment variables:**
   ```bash
   nano .env
   ```

2. **Update the following values:**
   ```env
   NODE_ENV=production
   PORT=5000
   MONGO_ROOT_USERNAME=admin
   MONGO_ROOT_PASSWORD=your-secure-password
   MONGO_DATABASE=mmodb
   JWT_SECRET=your-super-secret-jwt-key
   CORS_ORIGIN=http://31.97.70.79:2023
   ```

### Step 3: Deploy

1. **Run the deployment script:**
   ```bash
   ./deploy.sh
   ```

2. **Or manually:**
   ```bash
   docker-compose up --build -d
   ```

### Step 4: Verify Deployment

1. **Check if services are running:**
   ```bash
   docker-compose ps
   ```

2. **Check logs:**
   ```bash
   docker-compose logs -f
   ```

3. **Test the API:**
   ```bash
   curl http://localhost:2023/api/health
   ```

### Step 5: Access Your Backend

- **API Base URL:** `http://31.97.70.79:2023/api`
- **Health Check:** `http://31.97.70.79:2023/api/health`
- **Admin Panel:** `http://31.97.70.79:2023/api/admin`

### Useful Commands

```bash
# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Restart services
docker-compose restart

# Update and redeploy
docker-compose down
docker-compose up --build -d

# Access MongoDB
docker-compose exec mongodb mongosh -u admin -p your-password

# Backup database
docker-compose exec mongodb mongodump --username admin --password your-password --authenticationDatabase admin --db museumdb --out /backup
```

### Database Management

The MongoDB database will be automatically initialized with:
- All necessary collections
- Admin user (username: admin, email: admin@museum.af)
- Proper permissions and indexes

### File Uploads

Uploaded images will be stored in:
- Container: `/app/includes/images`
- Host: `./includes/images`

### Troubleshooting

1. **Port already in use:**
   ```bash
   sudo netstat -tulpn | grep :2023
   sudo kill -9 <PID>
   ```

2. **Permission issues:**
   ```bash
   sudo chown -R $USER:$USER includes/images
   ```

3. **Container won't start:**
   ```bash
   docker-compose logs museum_backend
   ```

### Security Notes

- Change default passwords in production
- Use strong JWT secrets
- Configure firewall rules
- Enable SSL/TLS in production
- Regular database backups