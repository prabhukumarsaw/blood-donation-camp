#!/usr/bin/env node

const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/blood-platform';

console.log('🩸 Testing MongoDB Connection');
console.log('============================\n');

console.log(`Connecting to: ${MONGODB_URI.replace(/\/\/.*@/, '//***:***@')}`);

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected successfully!');
    console.log('✅ Database:', mongoose.connection.db.databaseName);
    console.log('✅ Host:', mongoose.connection.host);
    console.log('✅ Port:', mongoose.connection.port);
    
    // Test creating a simple document
    const testSchema = new mongoose.Schema({ name: String, createdAt: { type: Date, default: Date.now } });
    const TestModel = mongoose.model('ConnectionTest', testSchema);
    
    return TestModel.create({ name: 'Connection Test' });
  })
  .then(() => {
    console.log('✅ Test document created successfully!');
    console.log('\n🎉 MongoDB setup is working correctly!');
    console.log('\nYou can now run: pnpm dev');
  })
  .catch((error) => {
    console.error('❌ MongoDB connection failed:');
    console.error(error.message);
    
    if (error.message.includes('IP')) {
      console.log('\n💡 Solution: Add your IP address to MongoDB Atlas whitelist');
      console.log('   1. Go to MongoDB Atlas dashboard');
      console.log('   2. Navigate to "Network Access"');
      console.log('   3. Click "Add IP Address"');
      console.log('   4. Add your current IP address');
    } else if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Solution: Start MongoDB locally');
      console.log('   Windows: net start MongoDB');
      console.log('   macOS: brew services start mongodb-community');
      console.log('   Linux: sudo systemctl start mongodb');
    } else if (error.message.includes('authentication')) {
      console.log('\n💡 Solution: Check your MongoDB credentials');
      console.log('   Make sure username and password are correct in MONGODB_URI');
    }
    
    console.log('\n📚 For detailed setup instructions, see MONGODB_SETUP.md');
    process.exit(1);
  })
  .finally(() => {
    mongoose.disconnect();
  });
