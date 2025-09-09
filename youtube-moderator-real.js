const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Store active live chat IDs and polling intervals
const activeChats = new Map();

// YouTube API setup
const youtube = google.youtube({
  version: 'v3',
  auth: process.env.YOUTUBE_API_KEY || 'AIzaSyDOQD7ca1e3ylDWlOeT45pVmtht4qvXL1w'
});

// Function to get live chat ID from channel ID
async function getLiveChatId(channelId) {
  try {
    const response = await youtube.search.list({
      part: 'snippet',
      channelId: channelId,
      eventType: 'live',
      type: 'video',
      maxResults: 1
    });

    if (response.data.items && response.data.items.length > 0) {
      const videoId = response.data.items[0].id.videoId;
      
      // Get video details to get live chat ID
      const videoResponse = await youtube.videos.list({
        part: 'liveStreamingDetails',
        id: videoId
      });

      if (videoResponse.data.items && videoResponse.data.items.length > 0) {
        return videoResponse.data.items[0].liveStreamingDetails.activeLiveChatId;
      }
    }
    return null;
  } catch (error) {
    console.error('Error getting live chat ID:', error);
    return null;
  }
}

// Function to poll live chat messages
async function pollLiveChatMessages(liveChatId, channelId, bannedWords, io) {
  try {
    const response = await youtube.liveChatMessages.list({
      liveChatId: liveChatId,
      part: 'snippet,authorDetails'
    });

    if (response.data.items) {
      response.data.items.forEach(item => {
        const message = {
          id: item.id,
          author: item.authorDetails.displayName,
          message: item.snippet.displayMessage,
          publishedAt: item.snippet.publishedAt,
          channelId: channelId
        };

        // Check for banned words
        const hasBannedWord = bannedWords.some(word => 
          message.message.toLowerCase().includes(word.toLowerCase())
        );

        // Emit to connected clients
        if (io) {
          io.emit('newMessage', {
            ...message,
            isDeleted: hasBannedWord
          });
        }

        // If moderation is active and message has banned words, delete it
        if (hasBannedWord && activeChats.has(channelId)) {
          deleteMessage(item.id);
        }
      });
    }

    // Schedule next poll
    if (response.data.pollingIntervalMillis) {
      setTimeout(() => {
        if (activeChats.has(channelId)) {
          pollLiveChatMessages(liveChatId, channelId, bannedWords, io);
        }
      }, response.data.pollingIntervalMillis);
    }
  } catch (error) {
    console.error('Error polling live chat:', error);
  }
}

// Function to delete a message
async function deleteMessage(messageId) {
  try {
    await youtube.liveChatMessages.delete({
      id: messageId
    });
    console.log('Message deleted:', messageId);
  } catch (error) {
    console.error('Error deleting message:', error);
  }
}

// Socket.IO setup
const http = require('http');
const { Server } = require('socket.io');
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>YouTube Moderator Pro - Real Live Chat</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            background: linear-gradient(135deg, #0f0f23, #1a1a2e);
            color: white;
            margin: 0;
            padding: 20px;
        }
        .container { max-width: 1200px; margin: 0 auto; }
        .header { text-align: center; margin-bottom: 30px; }
        .header h1 { color: #4ecdc4; font-size: 2.5rem; margin-bottom: 10px; }
        .panel {
            background: rgba(255,255,255,0.1);
            padding: 20px;
            margin: 20px 0;
            border-radius: 10px;
        }
        .input { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #444; background: rgba(255,255,255,0.1); color: white; border-radius: 5px; }
        .btn { padding: 10px 20px; margin: 5px; border: none; border-radius: 5px; cursor: pointer; color: white; }
        .btn.primary { background: #4ecdc4; }
        .btn.danger { background: #ff6b6b; }
        .btn.success { background: #10b981; }
        .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
        .status.connected { background: rgba(16,185,129,0.2); color: #10b981; }
        .status.disconnected { background: rgba(239,68,68,0.2); color: #ef4444; }
        .chat-container { height: 400px; overflow-y: auto; background: rgba(0,0,0,0.3); padding: 15px; border-radius: 5px; }
        .message { padding: 10px; margin: 5px 0; background: rgba(255,255,255,0.1); border-radius: 5px; }
        .message.deleted { background: rgba(239,68,68,0.2); opacity: 0.7; }
        .banned-word { background: #ff6b6b; color: white; padding: 5px 10px; margin: 3px; border-radius: 15px; display: inline-block; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-top: 20px; }
        .stat-card { background: rgba(78,205,196,0.1); padding: 20px; border-radius: 10px; text-align: center; }
        .stat-number { font-size: 2rem; font-weight: bold; color: #4ecdc4; }
        .live-indicator { 
            display: inline-block; 
            width: 10px; 
            height: 10px; 
            background: #ff0000; 
            border-radius: 50%; 
            margin-right: 10px; 
            animation: pulse 1s infinite; 
        }
        @keyframes pulse { 0% { opacity: 1; } 50% { opacity: 0.5; } 100% { opacity: 1; } }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>YouTube Moderator Pro - Real Live Chat</h1>
            <p>Connect to actual YouTube live streams and moderate real chat messages</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div class="panel">
                <h3>Channel Connection</h3>
                <input type="text" class="input" id="channelId" placeholder="YouTube Channel ID (e.g., UC1234567890abcdef)">
                <input type="password" class="input" id="apiKey" placeholder="YouTube API Key" value="AIzaSyDOQD7ca1e3ylDWlOeT45pVmtht4qvXL1w">
                <button class="btn success" onclick="connectToLiveChat()">Connect to Live Chat</button>
                <button class="btn danger" onclick="disconnectFromLiveChat()">Disconnect</button>
                <div id="connectionStatus" class="status disconnected">Not connected</div>
            </div>
            
            <div class="panel">
                <h3>Banned Words</h3>
                <input type="text" class="input" id="bannedWord" placeholder="Enter word to ban">
                <button class="btn primary" onclick="addBannedWord()">Add Word</button>
                <button class="btn danger" onclick="clearBannedWords()">Clear All</button>
                <div id="bannedWordsList" style="margin-top: 15px;"></div>
            </div>
        </div>
        
        <div class="panel">
            <h3><span class="live-indicator" id="liveIndicator" style="display: none;"></span>Live Chat Messages</h3>
            <button class="btn success" onclick="startModeration()">Start Moderation</button>
            <button class="btn danger" onclick="stopModeration()">Stop Moderation</button>
            <button class="btn primary" onclick="clearChat()">Clear Chat</button>
            <div id="chatMessages" class="chat-container"></div>
        </div>
        
        <div class="panel">
            <h3>Statistics</h3>
            <div class="stats">
                <div class="stat-card">
                    <div class="stat-number" id="totalMessages">0</div>
                    <div>Total Messages</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" id="deletedMessages">0</div>
                    <div>Messages Deleted</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" id="bannedWordsCount">0</div>
                    <div>Banned Words</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" id="uptime">0m</div>
                    <div>Uptime</div>
                </div>
            </div>
        </div>
    </div>

    <script src="/socket.io/socket.io.js"></script>
    <script>
        var socket = io();
        var isConnected = false;
        var isModerating = false;
        var bannedWords = ['spam', 'hate', 'troll', 'stupid', 'idiot'];
        var stats = { totalMessages: 0, deletedMessages: 0, uptime: 0 };
        var uptimeInterval;

        // Socket.IO event listeners
        socket.on('newMessage', function(message) {
            addChatMessage(message.author, message.message, message.isDeleted);
        });

        function connectToLiveChat() {
            var channelId = document.getElementById('channelId').value;
            var apiKey = document.getElementById('apiKey').value;
            
            if (!channelId || !apiKey) {
                alert('Please enter both Channel ID and API Key');
                return;
            }
            
            // Send connection request to server
            fetch('/api/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ channelId: channelId, apiKey: apiKey })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    document.getElementById('connectionStatus').innerHTML = 'Connected to live chat: ' + channelId;
                    document.getElementById('connectionStatus').className = 'status connected';
                    document.getElementById('liveIndicator').style.display = 'inline-block';
                    isConnected = true;
                } else {
                    alert('Error: ' + data.error);
                }
            })
            .catch(error => {
                alert('Error connecting: ' + error);
            });
        }

        function disconnectFromLiveChat() {
            fetch('/api/disconnect', { method: 'POST' })
            .then(() => {
                document.getElementById('connectionStatus').innerHTML = 'Not connected';
                document.getElementById('connectionStatus').className = 'status disconnected';
                document.getElementById('liveIndicator').style.display = 'none';
                isConnected = false;
                stopModeration();
            });
        }

        function addBannedWord() {
            var word = document.getElementById('bannedWord').value.trim();
            if (word && bannedWords.indexOf(word.toLowerCase()) === -1) {
                bannedWords.push(word.toLowerCase());
                updateBannedWordsList();
                updateStats();
                document.getElementById('bannedWord').value = '';
            }
        }

        function removeBannedWord(word) {
            var index = bannedWords.indexOf(word);
            if (index > -1) {
                bannedWords.splice(index, 1);
                updateBannedWordsList();
                updateStats();
            }
        }

        function updateBannedWordsList() {
            var list = document.getElementById('bannedWordsList');
            var html = '';
            for (var i = 0; i < bannedWords.length; i++) {
                html += '<span class="banned-word">' + bannedWords[i] + ' <button onclick="removeBannedWord(\\'' + bannedWords[i] + '\\')" style="background:none;border:none;color:white;cursor:pointer;">×</button></span>';
            }
            list.innerHTML = html;
        }

        function clearBannedWords() {
            if (confirm('Clear all banned words?')) {
                bannedWords = [];
                updateBannedWordsList();
                updateStats();
            }
        }

        function startModeration() {
            if (!isConnected) {
                alert('Please connect to a live chat first');
                return;
            }
            isModerating = true;
            alert('Moderation started! Messages with banned words will be automatically deleted.');
        }

        function stopModeration() {
            isModerating = false;
            alert('Moderation stopped.');
        }

        function clearChat() {
            if (confirm('Clear all chat messages?')) {
                document.getElementById('chatMessages').innerHTML = '';
                stats.totalMessages = 0;
                stats.deletedMessages = 0;
                updateStats();
            }
        }

        function addChatMessage(user, message, isDeleted) {
            var chatDiv = document.getElementById('chatMessages');
            var messageDiv = document.createElement('div');
            messageDiv.className = 'message' + (isDeleted ? ' deleted' : '');
            messageDiv.innerHTML = '<strong>' + user + ':</strong> ' + message;
            chatDiv.appendChild(messageDiv);
            chatDiv.scrollTop = chatDiv.scrollHeight;
            
            stats.totalMessages++;
            if (isDeleted) stats.deletedMessages++;
            updateStats();
        }

        function updateStats() {
            document.getElementById('totalMessages').textContent = stats.totalMessages;
            document.getElementById('deletedMessages').textContent = stats.deletedMessages;
            document.getElementById('bannedWordsCount').textContent = bannedWords.length;
        }

        function startUptime() {
            uptimeInterval = setInterval(function() {
                stats.uptime++;
                var minutes = Math.floor(stats.uptime / 60);
                var seconds = stats.uptime % 60;
                document.getElementById('uptime').textContent = minutes + 'm ' + seconds + 's';
            }, 1000);
        }

        // API endpoints
        app.post('/api/connect', async (req, res) => {
            const { channelId, apiKey } = req.body;
            
            try {
                const liveChatId = await getLiveChatId(channelId);
                if (!liveChatId) {
                    return res.json({ success: false, error: 'No live chat found for this channel' });
                }
                
                // Store the active chat
                activeChats.set(channelId, {
                    liveChatId: liveChatId,
                    bannedWords: bannedWords,
                    isModerating: false
                });
                
                // Start polling
                pollLiveChatMessages(liveChatId, channelId, bannedWords, io);
                
                res.json({ success: true, liveChatId: liveChatId });
            } catch (error) {
                res.json({ success: false, error: error.message });
            }
        });

        app.post('/api/disconnect', (req, res) => {
            activeChats.clear();
            res.json({ success: true });
        });

        updateBannedWordsList();
        updateStats();
        startUptime();
    </script>
</body>
</html>
  `);
});

// API endpoints
app.post('/api/connect', async (req, res) => {
  const { channelId, apiKey } = req.body;
  
  try {
    const liveChatId = await getLiveChatId(channelId);
    if (!liveChatId) {
      return res.json({ success: false, error: 'No live chat found for this channel' });
    }
    
    // Store the active chat
    activeChats.set(channelId, {
      liveChatId: liveChatId,
      bannedWords: ['spam', 'hate', 'troll'],
      isModerating: false
    });
    
    // Start polling
    pollLiveChatMessages(liveChatId, channelId, ['spam', 'hate', 'troll'], io);
    
    res.json({ success: true, liveChatId: liveChatId });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.post('/api/disconnect', (req, res) => {
  activeChats.clear();
  res.json({ success: true });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Moderator Dashboard is running!' });
});

server.listen(PORT, () => {
  console.log('🎥 YouTube Moderator Dashboard running on http://localhost:' + PORT);
  console.log('📱 Open your browser and go to: http://localhost:5000');
  console.log('✨ Ready to moderate real YouTube live chat!');
});
