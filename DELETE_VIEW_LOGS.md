# Delete VIEW Audit Logs - LXC Container Instructions

## Since MongoDB is inside LXC container "exam"

### Option 1: Connect from inside the container (You're already there!)

Since you're already SSH'd into the container (root@exam), you can connect directly:

```bash
# Connect to MongoDB (if it's running locally in the container)
mongosh "mongodb://admin:museum123@localhost:27017/museumdb?authSource=admin"

# Or if MongoDB is in Docker inside the container:
docker exec -it museum_mongodb mongosh -u admin -p museum123 --authenticationDatabase admin
```

### Option 2: Check if MongoDB is running in Docker

```bash
# Check if MongoDB container is running
docker ps | grep mongo

# If you see a MongoDB container, connect to it:
docker exec -it <container_name> mongosh -u admin -p museum123 --authenticationDatabase admin
```

### Option 3: Use the Node.js script from inside the container

```bash
# Navigate to backend directory
cd /root/museum/backend

# Run the script
node scripts/deleteViewAuditLogs.js
```

### Option 4: Direct MongoDB commands (if MongoDB is installed directly)

```bash
# Connect to MongoDB
mongosh -u admin -p museum123 --authenticationDatabase admin

# Then in MongoDB shell:
use museumdb
db.auditlogs.countDocuments({ action: "VIEW" })
db.auditlogs.deleteMany({ action: "VIEW" })
```

### Option 5: Check your .env file for correct connection string

```bash
# Check the actual MongoDB connection string
cat /root/museum/backend/.env | grep MONGO
```

This will show you the exact connection string your app uses.

