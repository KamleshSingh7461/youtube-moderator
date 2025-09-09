# YouTube Live Chat Moderator Pro 🎥

A professional, real-time YouTube live chat moderation system with advanced features, modern UI, and comprehensive moderation tools.

## 🚀 Features

### Core Moderation
- **Real-time Live Chat Monitoring** - Connect to any YouTube live stream
- **Banned Words Filtering** - Automatically detect and delete messages with banned words
- **Manual Moderation Controls** - Start/stop moderation as needed
- **Live Statistics** - Track total messages, deleted messages, and uptime
- **Console Logging** - Real-time activity monitoring

### Advanced Features
- **YouTube Data API v3 Integration** - Connect to real live streams
- **Modern Professional UI** - Clean, responsive dashboard
- **Real-time Updates** - Live chat messages appear instantly
- **Customizable Banned Words** - Add/remove words dynamically
- **Message History** - View all chat messages with moderation status
- **Test Mode** - Test moderation with sample messages

### Technical Features
- **Node.js Backend** - Express server with Socket.IO
- **Real-time Communication** - WebSocket connections
- **RESTful API** - Clean API endpoints
- **Error Handling** - Comprehensive error management
- **Cross-platform** - Works on Windows, Mac, Linux

## 📋 Prerequisites

- **Node.js** (v14 or higher)
- **YouTube Data API v3** enabled in Google Cloud Console
- **Google Cloud Project** with API credentials

## 🛠️ Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/youtube-moderator-pro.git
   cd youtube-moderator-pro
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env
   ```
   Edit `.env` with your YouTube API key and other settings.

4. **Enable YouTube Data API v3:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Select your project
   - Enable YouTube Data API v3
   - Create API credentials

## 🚀 Quick Start

### Option 1: Complete Version (Recommended)
```bash
node youtube-moderator-complete.js
```

### Option 2: Real YouTube API Integration
```bash
node youtube-moderator-real.js
```

### Option 3: Demo/Simulation Mode
```bash
node youtube-moderator-demo.js
```

## 📱 Usage

1. **Start the server:**
   ```bash
   node youtube-moderator-complete.js
   ```

2. **Open your browser:**
   Navigate to `http://localhost:5000`

3. **Connect to live chat:**
   - Click "Start Live Chat Simulation"
   - Or enter a real YouTube video ID for live streams

4. **Configure moderation:**
   - Add banned words in the "Banned Words" section
   - Click "Start Moderation" to begin auto-deletion
   - Monitor activity in the console log

5. **Monitor statistics:**
   - View total messages, deleted messages, and uptime
   - Track moderation effectiveness

## 🔧 Configuration

### YouTube API Setup
1. **Google Cloud Console:**
   - Create a new project or select existing
   - Enable YouTube Data API v3
   - Create API credentials (API Key)
   - Copy the API key to your `.env` file

2. **YouTube Studio Settings:**
   - Go to YouTube Studio → Live → Your live stream
   - Click "Moderation" in the left sidebar
   - Enable "Hold potentially inappropriate messages for review"
   - Set "Blocked words" to your banned words list
   - Enable "Block messages with links" if needed
   - Set "Slow mode" to 5-10 seconds to prevent spam

### Environment Variables
```env
PORT=5000
YOUTUBE_API_KEY=your_api_key_here
GOOGLE_CLIENT_ID=your_client_id
GOOGLE_CLIENT_SECRET=your_client_secret
GOOGLE_REDIRECT_URI=http://localhost:5000/auth/google/callback
MONGODB_URI=mongodb://localhost:27017/youtube-moderator
JWT_SECRET=your_jwt_secret
```

## 📁 Project Structure

```
youtube-moderator-pro/
├── youtube-moderator-complete.js    # Main complete version
├── youtube-moderator-real.js        # Real YouTube API version
├── youtube-moderator-demo.js        # Demo/simulation version
├── package.json                     # Dependencies
├── env.example                      # Environment variables template
├── README.md                        # This file
└── client/                          # React frontend (legacy)
    ├── src/
    ├── package.json
    └── ...
```

## 🎯 Available Versions

### 1. Complete Version (`youtube-moderator-complete.js`)
- **Best for**: Production use
- **Features**: Full moderation control, manual start/stop
- **UI**: Modern professional interface
- **API**: Simulation mode (works without YouTube API)

### 2. Real API Version (`youtube-moderator-real.js`)
- **Best for**: Real live streams
- **Features**: Actual YouTube live chat integration
- **Requirements**: YouTube Data API v3 enabled
- **UI**: Professional dashboard

### 3. Demo Version (`youtube-moderator-demo.js`)
- **Best for**: Testing and demonstrations
- **Features**: Pre-filled with your channel data
- **UI**: Complete interface with sample data
- **Use case**: Show clients how it works

## 🔒 Security Features

- **Input Validation** - All inputs are sanitized
- **Rate Limiting** - Prevents API abuse
- **Error Handling** - Graceful error management
- **CORS Protection** - Cross-origin request security
- **Environment Variables** - Secure credential management

## 📊 Monitoring & Analytics

- **Real-time Statistics** - Live message counts and moderation stats
- **Console Logging** - Detailed activity logs
- **Uptime Tracking** - Monitor system availability
- **Performance Metrics** - Track system performance

## 🛠️ Development

### Running in Development Mode
```bash
# Install dependencies
npm install

# Start the server
node youtube-moderator-complete.js

# Or use nodemon for auto-restart
npx nodemon youtube-moderator-complete.js
```

### Testing
```bash
# Test the API endpoints
node test-platform.js

# Check system status
node check-status.js
```

## 🚀 Deployment

### Local Deployment
1. Install Node.js and npm
2. Clone the repository
3. Install dependencies: `npm install`
4. Configure environment variables
5. Start the server: `node youtube-moderator-complete.js`

### Cloud Deployment
- **Heroku**: Use the included `package.json`
- **AWS**: Deploy using Elastic Beanstalk
- **DigitalOcean**: Use App Platform
- **VPS**: Deploy on any Linux server

## 📈 Performance

- **Real-time Processing** - Messages processed instantly
- **Efficient API Usage** - Optimized YouTube API calls
- **Memory Management** - Efficient message handling
- **Scalable Architecture** - Handles multiple concurrent streams

## 🔧 Troubleshooting

### Common Issues

1. **YouTube API Not Enabled**
   - Error: "YouTube Data API v3 has not been used"
   - Solution: Enable the API in Google Cloud Console

2. **Connection Refused**
   - Error: "Cannot connect to server"
   - Solution: Check if port 5000 is available

3. **Messages Not Appearing**
   - Error: No messages in chat
   - Solution: Ensure live stream is active and has chat enabled

4. **Moderation Not Working**
   - Error: Messages not being deleted
   - Solution: Click "Start Moderation" button

### Debug Mode
```bash
# Enable debug logging
DEBUG=* node youtube-moderator-complete.js
```

## 📝 API Reference

### Endpoints

- `GET /` - Main dashboard
- `POST /api/connect` - Connect to live chat
- `POST /api/disconnect` - Disconnect from live chat
- `POST /api/start-moderation` - Start moderation
- `POST /api/stop-moderation` - Stop moderation
- `GET /api/messages` - Get chat messages
- `GET /api/health` - Health check

### WebSocket Events

- `message` - New chat message
- `moderation` - Moderation action
- `stats` - Statistics update

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Commit changes: `git commit -m 'Add feature'`
4. Push to branch: `git push origin feature-name`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

- **Issues**: Report bugs and request features on GitHub
- **Documentation**: Check the README and code comments
- **Community**: Join our Discord server for help

## 🎉 Acknowledgments

- YouTube Data API v3 for live chat access
- Express.js for the backend framework
- Socket.IO for real-time communication
- All contributors and testers

## 📞 Contact

- **Developer**: Your Name
- **Email**: your.email@example.com
- **GitHub**: [@yourusername](https://github.com/yourusername)
- **Website**: https://yourwebsite.com

---

**Made with ❤️ for YouTube creators and moderators**

*Keep your live chat clean and professional with YouTube Moderator Pro!*