const fs = require('fs');
const path = require('path');

console.log('🔧 Setting up Google OAuth for YouTube Moderator Pro...\n');

// Check if .env exists
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  console.log('✅ .env file already exists');
} else {
  console.log('📝 Creating .env file...');
  
  const envContent = `# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/youtube-moderator-saas

# JWT Secret (change this in production!)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Google OAuth2 Credentials
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5000/api/channels/connect

# Server Configuration
PORT=5000
NODE_ENV=development

# YouTube API
YOUTUBE_API_KEY=your_youtube_api_key
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created');
}

console.log('\n📋 Next Steps:');
console.log('1. Go to Google Cloud Console: https://console.cloud.google.com/');
console.log('2. Create a new project or select existing one');
console.log('3. Enable YouTube Data API v3');
console.log('4. Create OAuth2 credentials:');
console.log('   - Application type: Web application');
console.log('   - Authorized redirect URIs: http://localhost:5000/api/channels/connect');
console.log('5. Update the .env file with your actual credentials');
console.log('6. Restart the server: npm run start:full');

console.log('\n🎯 For now, you can test the platform without YouTube integration:');
console.log('- Landing page: http://localhost:5000');
console.log('- Dashboard: http://localhost:3000');
console.log('- Register a user account to test the SaaS features');

console.log('\n✨ Your SaaS platform is ready to sell!');
