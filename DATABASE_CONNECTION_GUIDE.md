# 🔌 MongoDB Database Connection Guide

## Connection Information

Based on your configuration:
- **Database Type**: MongoDB
- **Default Username**: `admin`
- **Default Password**: `museum123`
- **Default Database**: `museumdb`
- **Port**: `27017`

## Method 1: MongoDB Shell (mongosh)

### Connect from Server (if MongoDB is on same server):
```bash
# If MongoDB is running locally
mongosh

# Or with authentication
mongosh -u admin -p museum123 --authenticationDatabase admin

# Or connect to specific database
mongosh "mongodb://admin:museum123@localhost:27017/museumdb?authSource=admin"
```

### Connect from Remote:
```bash
mongosh "mongodb://admin:museum123@31.97.70.79:27017/museumdb?authSource=admin"
```

## Method 2: MongoDB Compass (GUI Tool)

1. **Download MongoDB Compass**: https://www.mongodb.com/try/download/compass

2. **Connection String**:
   ```
   mongodb://admin:museum123@31.97.70.79:27017/museumdb?authSource=admin
   ```

3. **Or enter manually**:
   - Host: `31.97.70.79` (or `localhost` if local)
   - Port: `27017`
   - Username: `admin`
   - Password: `museum123`
   - Authentication Database: `admin`
   - Database: `museumdb`

## Method 3: Using Docker (if MongoDB is in Docker)

```bash
# If MongoDB is in a Docker container
docker exec -it museum_mongodb mongosh -u admin -p museum123 --authenticationDatabase admin

# Or if container name is different
docker ps  # Find your MongoDB container name
docker exec -it <container_name> mongosh -u admin -p museum123 --authenticationDatabase admin
```

## Method 4: Delete VIEW Logs Directly

Once connected, run:

```javascript
// Switch to your database
use museumdb

// Check how many VIEW logs exist
db.auditlogs.countDocuments({ action: "VIEW" })

// Delete all VIEW logs
db.auditlogs.deleteMany({ action: "VIEW" })

// Verify deletion
db.auditlogs.countDocuments({ action: "VIEW" })
```

## Method 5: Using Node.js Script

If you have the backend environment set up:

```bash
cd /var/snap/lxd/common/lxd/containers/exam/rootfs/root/museum/backend
node scripts/deleteViewAuditLogs.js
```

## Finding Your Actual Connection String

Check your `.env` file on the server:
```bash
# SSH into server
ssh root@31.97.70.79

# Check environment file
cat /var/snap/lxd/common/lxd/containers/exam/rootfs/root/museum/backend/.env | grep MONGO
```

## Common Connection Strings

### Local MongoDB (no auth):
```
mongodb://localhost:27017/museumdb
```

### Local MongoDB (with auth):
```
mongodb://admin:museum123@localhost:27017/museumdb?authSource=admin
```

### Remote MongoDB:
```
mongodb://admin:museum123@31.97.70.79:27017/museumdb?authSource=admin
```

### Docker MongoDB:
```
mongodb://admin:museum123@mongodb:27017/museumdb?authSource=admin
```

## Troubleshooting

### Connection Refused
- Check if MongoDB is running: `systemctl status mongod` or `docker ps`
- Check firewall: `sudo ufw status`
- Verify port 27017 is open

### Authentication Failed
- Verify username/password in `.env` file
- Check authentication database (usually `admin`)
- Ensure user has proper permissions

### Cannot Find MongoDB
- Install MongoDB: `sudo apt-get install mongodb` (Ubuntu/Debian)
- Or use Docker: `docker run -d -p 27017:27017 mongo:6.0`

