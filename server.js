const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const channelRoutes = require('./routes/channels');
const subscriptionRoutes = require('./routes/subscription');
const adminRoutes = require('./routes/admin');
const messageRoutes = require('./routes/messages');
const bannedWordsRoutes = require('./routes/bannedWords');
const logsRoutes = require('./routes/logs');
const moderationRoutes = require('./routes/moderation');

const { startChatPolling } = require('./services/chatPoller');
const { initializeSocketHandlers } = require('./services/socketHandler');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production' ? false : "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/channels', channelRoutes);
app.use('/api/subscription', subscriptionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/banned-words', bannedWordsRoutes);
app.use('/api/logs', logsRoutes);
app.use('/api/moderate', moderationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Dashboard route - redirect to React app
app.get('/dashboard', (req, res) => {
  res.redirect('http://localhost:3000');
});

// Catch all other routes and serve the landing page
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize Socket.IO handlers
initializeSocketHandlers(io);

// Make io available to routes
app.set('io', io);

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/youtube-moderator')
  .then(() => {
    console.log('✅ Connected to MongoDB');
    
    // Start chat polling after DB connection
    startChatPolling(io);
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📱 Dashboard: http://localhost:3000`);
  console.log(`🔧 API: http://localhost:${PORT}/api`);
});
