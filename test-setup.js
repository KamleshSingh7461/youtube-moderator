const mongoose = require('mongoose');
require('dotenv').config();

// Test database connection
async function testDatabaseConnection() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/youtube-moderator');
    console.log('✅ Database connection successful');
    
    // Test creating a sample banned word
    const BannedWord = require('./models/BannedWord');
    const testWord = new BannedWord({
      word: 'test',
      severity: 'delete',
      case_sensitive: false
    });
    
    await testWord.save();
    console.log('✅ Database write test successful');
    
    // Clean up test data
    await BannedWord.deleteOne({ word: 'test' });
    console.log('✅ Database cleanup successful');
    
    await mongoose.disconnect();
    console.log('✅ Database disconnection successful');
    
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    process.exit(1);
  }
}

// Test environment variables
function testEnvironmentVariables() {
  const required = [
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_REDIRECT_URI'
  ];
  
  const missing = required.filter(key => !process.env[key]);
  
  if (missing.length > 0) {
    console.error('❌ Missing required environment variables:', missing.join(', '));
    console.log('📝 Please create a .env file with the required variables');
    process.exit(1);
  }
  
  console.log('✅ Environment variables check passed');
}

// Test Google API connection
async function testGoogleAPI() {
  try {
    const { google } = require('googleapis');
    
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );
    
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: ['https://www.googleapis.com/auth/youtube.force-ssl'],
      prompt: 'consent'
    });
    
    console.log('✅ Google API configuration successful');
    console.log('🔗 Auth URL generated:', authUrl.substring(0, 50) + '...');
    
  } catch (error) {
    console.error('❌ Google API test failed:', error.message);
    process.exit(1);
  }
}

// Run all tests
async function runTests() {
  console.log('🧪 Running system tests...\n');
  
  testEnvironmentVariables();
  await testGoogleAPI();
  await testDatabaseConnection();
  
  console.log('\n🎉 All tests passed! System is ready to run.');
  console.log('\n📋 Next steps:');
  console.log('1. Start MongoDB: mongod');
  console.log('2. Start backend: npm run dev');
  console.log('3. Start frontend: cd client && npm start');
  console.log('4. Open http://localhost:3000');
}

runTests().catch(console.error);
