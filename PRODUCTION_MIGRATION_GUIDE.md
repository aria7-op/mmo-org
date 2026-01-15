# Production Server Migration Guide

## Creating Admin User on Production Server

### Step 1: SSH into Production Server
```bash
ssh root@31.97.70.79
```

### Step 2: Navigate to Backend Directory
```bash
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend
```

### Step 3: Verify Environment Variables
```bash
# Check if .env file exists and has correct MongoDB connection
cat .env | grep MONGODB_URI
# Should show: MONGODB_URI=mongodb://...
```

### Step 4: Create Admin User
```bash
# Run the admin creation script
node scripts/create-admin-ngo.js
```

**Expected Output:**
```
✅ Connected to MongoDB
✅ Admin user created successfully!
   Username: admin
   Password: admin123
   Email: admin@mmo.org.af
🔌 Disconnected from MongoDB
```

**If admin already exists:**
```
✅ Connected to MongoDB
ℹ️  Admin user already exists
🔌 Disconnected from MongoDB
```

### Step 5: Verify Admin User
```bash
# Check if admin user was created
node scripts/check-admin-users.js
```

### Step 6: Test Login
```bash
# Test login from server
curl -X POST http://localhost:6548/bck/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Or test from your local machine:
```bash
curl -X POST https://backend.mmo.org.af/bck/admin/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

---

## Alternative: Using npm Scripts

If `package.json` has migration scripts:

```bash
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend
npm run migrate
# or
npm run create-admin
```

---

## Troubleshooting

### Issue: "Cannot find module"
**Solution:** Install dependencies first
```bash
npm install --production
```

### Issue: "MongoDB connection failed"
**Solution:** Check MongoDB connection string in `.env`
```bash
# Verify MongoDB is running and accessible
# Check .env file has correct MONGODB_URI
cat .env | grep MONGODB_URI
```

### Issue: "Permission denied"
**Solution:** Check file permissions
```bash
chmod +x scripts/create-admin-ngo.js
# Or run with node directly
node scripts/create-admin-ngo.js
```

### Issue: "Admin user already exists but login fails"
**Solution:** Reset password
```bash
# The script will update password if it doesn't match
node scripts/create-admin-ngo.js
```

---

## Quick One-Liner (if you have SSH access)

```bash
ssh root@31.97.70.79 "cd /home/mmo/domains/backend.mmo.org.af/public_html/backend && node scripts/create-admin-ngo.js"
```

---

## Security Notes

⚠️ **IMPORTANT:** After creating the admin user:
1. Change the default password `admin123` to a strong password
2. Update the password in the database or use the admin panel to change it
3. Consider using environment variables for admin credentials in production

---

## Database Migration (if needed)

If you need to run full database migrations:

```bash
cd /home/mmo/domains/backend.mmo.org.af/public_html/backend
node scripts/migrate.js
```

---

**Last Updated:** December 11, 2025

