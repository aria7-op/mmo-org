# 🗄️ Museum Database Setup Guide

## 📋 Prerequisites

1. **MongoDB Installation**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install mongodb
   
   # macOS with Homebrew
   brew install mongodb-community
   
   # Windows
   # Download from https://www.mongodb.com/try/download/community
   ```

2. **Start MongoDB Service**
   ```bash
   # Ubuntu/Debian
   sudo systemctl start mongod
   sudo systemctl enable mongod
   
   # macOS
   brew services start mongodb-community
   
   # Windows
   # Start MongoDB service from Services panel
   ```

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
The `.env` file is already created with default settings:
```env
MONGO_URL=mongodb://localhost:27017/museum_database
PORT=8000
NODE_ENV=development
```

### 3. Run Migration (Populate Database)
```bash
npm run migrate
```

### 4. Start Server
```bash
npm start
# or
npm run dev
```

## 📊 Database Collections

The migration will create the following collections:

| Collection | Model | Description |
|------------|-------|-------------|
| `abouts` | About | Organization information |
| `articles` | Articles | News articles and publications |
| `booksandjournals` | BooksJournals | Library collection |
| `donates` | Donate | Donation information |
| `events` | Events | Museum events |
| `exhibitions` | Exhibition | Current and upcoming exhibitions |
| `faqs` | Faqs | Frequently asked questions |
| `fees` | Fees | Admission fees and pricing |
| `galleries` | Gallery | Gallery items and artifacts |
| `magazines` | Magazine | Magazine collection |
| `news` | News | News and announcements |
| `opportunities` | Opportunities | Jobs, internships, etc. |
| `researches` | Research | Research papers and studies |
| `users` | Users | User accounts |
| `visitors` | Visitor | Visitor information |

## 🔧 Available Scripts

```bash
# Start development server
npm run dev

# Start production server
npm start

# Run database migration
npm run migrate

# Check MongoDB connection
mongo museum_database
```

## 🛠️ Troubleshooting

### MongoDB Connection Issues
1. **Check if MongoDB is running:**
   ```bash
   sudo systemctl status mongod
   ```

2. **Check MongoDB logs:**
   ```bash
   sudo tail -f /var/log/mongodb/mongod.log
   ```

3. **Test connection manually:**
   ```bash
   mongo mongodb://localhost:27017/museum_database
   ```

### Migration Issues
1. **Clear existing data:**
   ```bash
   mongo museum_database --eval "db.dropDatabase()"
   npm run migrate
   ```

2. **Check JSON files:**
   ```bash
   ls -la db/
   ```

### Port Issues
1. **Check if port 8000 is available:**
   ```bash
   lsof -i :8000
   ```

2. **Change port in .env:**
   ```env
   PORT=8001
   ```

## 📈 Database Statistics

After migration, you can check collection statistics:
```bash
mongo museum_database --eval "
  db.stats();
  db.abouts.countDocuments();
  db.galleries.countDocuments();
  db.events.countDocuments();
"
```

## 🔄 Re-migration

To re-run migration (clears existing data):
```bash
npm run migrate
```

## 📝 Notes

- All timestamps are automatically managed by Mongoose
- ObjectIds are properly converted from JSON format
- Date fields are converted from MongoDB date format
- The migration script handles all data type conversions automatically