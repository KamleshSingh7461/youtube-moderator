const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// YouTube API setup
const youtube = google.youtube({
  version: 'v3',
  auth: 'AIzaSyDOQD7ca1e3ylDWlOeT45pVmtht4qvXL1w'
});

// Store active live chat
let activeLiveChat = null;
let bannedWords = ['spam', 'hate', 'troll', 'stupid', 'idiot', 'bad', 'awful'];

// Function to get live chat ID from video ID
async function getLiveChatIdFromVideo(videoId) {
  try {
    const response = await youtube.videos.list({
      part: 'liveStreamingDetails',
      id: videoId
    });

    if (response.data.items && response.data.items.length > 0) {
      const liveDetails = response.data.items[0].liveStreamingDetails;
      if (liveDetails.activeLiveChatId) {
        return liveDetails.activeLiveChatId;
      }
    }
    return null;
  } catch (error) {
    console.error('Error getting live chat ID:', error.message);
    return null;
  }
}

// Function to poll live chat messages
async function pollLiveChatMessages(liveChatId) {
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
          publishedAt: item.snippet.publishedAt
        };

        console.log('📨 New message:', message.author + ':', message.message);

        // Check for banned words
        const hasBannedWord = bannedWords.some(word => 
          message.message.toLowerCase().includes(word.toLowerCase())
        );

        if (hasBannedWord) {
          console.log('🚫 Banned word detected:', message.message);
          // Delete the message
          deleteMessage(item.id);
        }
      });
    }

    // Schedule next poll
    if (response.data.pollingIntervalMillis) {
      setTimeout(() => {
        if (activeLiveChat) {
          pollLiveChatMessages(liveChatId);
        }
      }, response.data.pollingIntervalMillis);
    }
  } catch (error) {
    console.error('Error polling live chat:', error.message);
  }
}

// Function to delete a message
async function deleteMessage(messageId) {
  try {
    await youtube.liveChatMessages.delete({
      id: messageId
    });
    console.log('✅ Message deleted:', messageId);
  } catch (error) {
    console.error('Error deleting message:', error.message);
  }
}

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>YouTube Moderator Pro - Live Chat</title>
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
        .console { 
            background: rgba(0,0,0,0.5); 
            padding: 15px; 
            border-radius: 5px; 
            font-family: monospace; 
            font-size: 12px; 
            height: 200px; 
            overflow-y: auto; 
            margin-top: 10px;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>YouTube Moderator Pro - Live Chat</h1>
            <p>Connected to your actual live stream</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div class="panel">
                <h3>Live Stream Connection</h3>
                <input type="text" class="input" id="videoId" placeholder="Video ID (e.g., HtBg8BJU5wU)" value="HtBg8BJU5wU">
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
            <h3>Console Log</h3>
            <div id="console" class="console"></div>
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

    <script>
        var isConnected = false;
        var isModerating = false;
        var bannedWords = ['spam', 'hate', 'troll', 'stupid', 'idiot', 'bad', 'awful'];
        var stats = { totalMessages: 0, deletedMessages: 0, uptime: 0 };
        var uptimeInterval;

        function log(message) {
            var console = document.getElementById('console');
            var time = new Date().toLocaleTimeString();
            console.innerHTML += '[' + time + '] ' + message + '\\n';
            console.scrollTop = console.scrollHeight;
        }

        function connectToLiveChat() {
            var videoId = document.getElementById('videoId').value;
            
            if (!videoId) {
                alert('Please enter a Video ID');
                return;
            }
            
            log('Connecting to live chat for video: ' + videoId);
            
            fetch('/api/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ videoId: videoId })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    document.getElementById('connectionStatus').innerHTML = 'Connected to live chat: ' + videoId;
                    document.getElementById('connectionStatus').className = 'status connected';
                    document.getElementById('liveIndicator').style.display = 'inline-block';
                    isConnected = true;
                    log('✅ Connected to live chat successfully');
                } else {
                    log('❌ Error: ' + data.error);
                    alert('Error: ' + data.error);
                }
            })
            .catch(error => {
                log('❌ Connection error: ' + error);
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
                log('Disconnected from live chat');
            });
        }

        function addBannedWord() {
            var word = document.getElementById('bannedWord').value.trim();
            if (word && bannedWords.indexOf(word.toLowerCase()) === -1) {
                bannedWords.push(word.toLowerCase());
                updateBannedWordsList();
                updateStats();
                document.getElementById('bannedWord').value = '';
                log('Added banned word: ' + word);
            }
        }

        function removeBannedWord(word) {
            var index = bannedWords.indexOf(word);
            if (index > -1) {
                bannedWords.splice(index, 1);
                updateBannedWordsList();
                updateStats();
                log('Removed banned word: ' + word);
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
                log('Cleared all banned words');
            }
        }

        function startModeration() {
            if (!isConnected) {
                alert('Please connect to a live chat first');
                return;
            }
            isModerating = true;
            log('🚫 Moderation started - messages with banned words will be deleted');
            alert('Moderation started! Messages with banned words will be automatically deleted.');
        }

        function stopModeration() {
            isModerating = false;
            log('⏹️ Moderation stopped');
            alert('Moderation stopped.');
        }

        function clearChat() {
            if (confirm('Clear all chat messages?')) {
                document.getElementById('chatMessages').innerHTML = '';
                stats.totalMessages = 0;
                stats.deletedMessages = 0;
                updateStats();
                log('Cleared chat messages');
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
            
            log('📨 ' + user + ': ' + message + (isDeleted ? ' [DELETED]' : ''));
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

        updateBannedWordsList();
        updateStats();
        startUptime();
        log('YouTube Moderator Pro started');
    </script>
</body>
</html>
  `);
});

// API endpoints
app.post('/api/connect', async (req, res) => {
  const { videoId } = req.body;
  
  try {
    const liveChatId = await getLiveChatIdFromVideo(videoId);
    if (!liveChatId) {
      return res.json({ success: false, error: 'No live chat found for this video' });
    }
    
    // Store the active live chat
    activeLiveChat = {
      videoId: videoId,
      liveChatId: liveChatId
    };
    
    // Start polling
    pollLiveChatMessages(liveChatId);
    
    res.json({ success: true, liveChatId: liveChatId });
  } catch (error) {
    res.json({ success: false, error: error.message });
  }
});

app.post('/api/disconnect', (req, res) => {
  activeLiveChat = null;
  res.json({ success: true });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Moderator Dashboard is running!' });
});

app.listen(PORT, () => {
  console.log('🎥 YouTube Moderator Dashboard running on http://localhost:' + PORT);
  console.log('📱 Open your browser and go to: http://localhost:5000');
  console.log('✨ Ready to moderate your live chat!');
  console.log('🔧 Video ID: HtBg8BJU5wU');
});
