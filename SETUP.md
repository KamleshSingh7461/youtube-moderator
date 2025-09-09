# Quick Setup Guide

## 🚀 Quick Start (5 minutes)

### 1. Prerequisites
- Node.js 20+ installed
- MongoDB running locally
- Google Cloud Console project

### 2. Install Dependencies
```bash
npm install
cd client && npm install && cd ..
```

### 3. Google API Setup
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create project → Enable YouTube Data API v3
3. Create OAuth2 credentials:
   - Type: Web application
   - Redirect URI: `http://localhost:5000/auth/google/callback`
4. Copy Client ID and Secret

### 4. Environment Setup
Create `.env` file:
```env
MONGODB_URI=mongodb://localhost:27017/youtube-moderator
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
PORT=5000
NODE_ENV=development
```

### 5. Test Setup
```bash
npm test
```

### 6. Start Application
```bash
# Option 1: Start both backend and frontend
npm run start:full

# Option 2: Start separately
npm run dev          # Backend
cd client && npm start  # Frontend
```

### 7. Access Dashboard
Open `http://localhost:3000` in your browser

## 🎯 First Time Usage

1. **Login**: Click "Login with Google" and authorize
2. **Start Live Stream**: Begin a YouTube Live stream
3. **Add Banned Words**: Add some test words like "spam", "badword"
4. **Watch Magic**: See auto-moderation in action!

## 🔧 Troubleshooting

### MongoDB Connection Issues
```bash
# Start MongoDB
mongod

# Or use MongoDB Compass
# Connect to: mongodb://localhost:27017
```

### Google API Issues
- Check OAuth2 credentials are correct
- Ensure YouTube Data API v3 is enabled
- Verify redirect URI matches exactly

### Port Issues
- Backend runs on port 5000
- Frontend runs on port 3000
- Change ports in .env if needed

## 📱 Features Overview

- **Real-time Chat**: Live YouTube chat messages
- **Auto-Moderation**: Automatic message deletion/timeout/ban
- **Manual Controls**: Click buttons to moderate manually
- **Banned Words**: Add/remove words with severity levels
- **Action Logs**: See all moderation actions
- **Bulk Operations**: Select multiple messages for bulk actions

## 🆘 Need Help?

1. Check console logs for errors
2. Verify all environment variables
3. Ensure MongoDB is running
4. Check Google API credentials
5. Try restarting both servers

Happy moderating! 🎉
