# MongoDB Setup Guide

## Option 1: Local MongoDB Setup (Recommended for Development)

### Install MongoDB Locally

**Windows:**
1. Download MongoDB Community Server from https://www.mongodb.com/try/download/community
2. Install with default settings
3. Start MongoDB service:
   ```bash
   net start MongoDB
   ```

**macOS:**
```bash
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### Configure Environment Variables

Update your `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/blood-platform
MONGODB_DB_NAME=blood-platform
```

## Option 2: MongoDB Atlas (Cloud)

### Setup Steps:
1. Go to https://www.mongodb.com/atlas
2. Create a free account
3. Create a new cluster
4. Get your connection string
5. **IMPORTANT**: Add your IP address to the whitelist:
   - Go to "Network Access" in Atlas dashboard
   - Click "Add IP Address"
   - Add your current IP or use "0.0.0.0/0" for development (not recommended for production)

### Configure Environment Variables

Update your `.env` file:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/blood-platform
MONGODB_DB_NAME=blood-platform
```

## Quick Fix for Current Error

If you're getting the IP whitelist error, you can:

1. **Use Local MongoDB** (Recommended):
   ```env
   MONGODB_URI=mongodb://localhost:27017/blood-platform
   ```

2. **Or Fix Atlas IP Whitelist**:
   - Go to your MongoDB Atlas dashboard
   - Navigate to "Network Access"
   - Click "Add IP Address"
   - Select "Add Current IP Address" or add "0.0.0.0/0" for development

## Test Connection

Run this command to test your MongoDB connection:
```bash
node -e "
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blood-platform')
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.error('❌ MongoDB connection error:', err));
"
```

## Troubleshooting

### Common Issues:

1. **IP Whitelist Error**: Add your IP to MongoDB Atlas whitelist
2. **Connection String Error**: Check username/password in connection string
3. **Local MongoDB Not Running**: Start MongoDB service
4. **Port Issues**: Ensure MongoDB is running on port 27017

### Verify MongoDB is Running:
```bash
# Check if MongoDB is running
netstat -an | findstr 27017  # Windows
lsof -i :27017               # macOS/Linux
```
