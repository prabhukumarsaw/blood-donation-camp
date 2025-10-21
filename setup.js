#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🩸 Blood Donation Platform Setup');
console.log('================================\n');

// Check if .env exists
const envPath = path.join(process.cwd(), '.env');
const envExamplePath = path.join(process.cwd(), 'env.example.txt');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(envExamplePath)) {
    fs.copyFileSync(envExamplePath, envPath);
    console.log('✅ Created .env file from env.example.txt');
  } else {
    console.log('❌ env.example.txt not found');
  }
} else {
  console.log('✅ .env file already exists');
}

// Check MongoDB connection
console.log('\n📊 Database Setup:');
console.log('1. Make sure MongoDB is running locally or configure MongoDB Atlas');
console.log('2. Update MONGODB_URI in your .env file');
console.log('   - Local: mongodb://localhost:27017/blood-platform');
console.log('   - Atlas: mongodb+srv://username:password@cluster.mongodb.net/blood-platform');

// Check Clerk setup
console.log('\n🔐 Authentication Setup:');
console.log('1. Create a Clerk account at https://clerk.com');
console.log('2. Create a new application');
console.log('3. Copy your API keys to .env file:');
console.log('   - NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY');
console.log('   - CLERK_SECRET_KEY');

console.log('\n🚀 Next Steps:');
console.log('1. Install dependencies: pnpm install');
console.log('2. Start development server: pnpm dev');
console.log('3. Open http://localhost:3000');

console.log('\n📚 Documentation:');
console.log('- README.md contains detailed setup instructions');
console.log('- API documentation is available in the code comments');

console.log('\n✨ Setup complete! Happy coding!');
