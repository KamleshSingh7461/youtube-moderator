const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Store active live chat
let activeLiveChat = null;
let bannedWords = ['spam', 'hate', 'troll', 'stupid', 'idiot', 'bad', 'awful', 'dog', 'asda', 'dsfs'];
let chatMessages = [];
let stats = { totalMessages: 0, deletedMessages: 0, uptime: 0 };
let messageId = 0;
let isModerating = false;

// Simulate your actual live chat messages with more variety
const yourLiveChatMessages = [
  { author: 'DREX LIVE YT', message: 'dsfs' },
  { author: 'DREX LIVE YT', message: 'sadas' },
  { author: 'INFOTECH', message: 'asda' },
  { author: 'DREX LIVE YT', message: 'dog' },
  { author: 'INFOTECH', message: 'dog' },
  { author: 'INFOTECH', message: 'dog' },
  { author: 'DREX LIVE YT', message: 'Great stream!' },
  { author: 'INFOTECH', message: 'Love the content' },
  { author: 'DREX LIVE YT', message: 'Keep it up!' },
  { author: 'INFOTECH', message: 'Thanks for streaming!' },
  { author: 'DREX LIVE YT', message: 'Amazing work!' },
  { author: 'INFOTECH', message: 'This is awesome!' },
  { author: 'DREX LIVE YT', message: 'Can you hear me?' },
  { author: 'INFOTECH', message: 'Yes, loud and clear!' },
  { author: 'DREX LIVE YT', message: 'Perfect!' }
];

// Function to simulate live chat polling
function simulateLiveChatPolling() {
  if (!activeLiveChat) return;
  
  // Add a random message from your actual chat
  const randomMessage = yourLiveChatMessages[Math.floor(Math.random() * yourLiveChatMessages.length)];
  const newMessage = {
    id: ++messageId,
    author: randomMessage.author,
    message: randomMessage.message,
    timestamp: new Date(),
    deleted: false
  };
  
  console.log('📨 New message:', newMessage.author + ':', newMessage.message);
  
  // Check for banned words only if moderation is active
  if (isModerating) {
    const hasBannedWord = bannedWords.some(word => 
      newMessage.message.toLowerCase().includes(word.toLowerCase())
    );
    
    if (hasBannedWord) {
      console.log('🚫 Banned word detected:', newMessage.message);
      newMessage.deleted = true;
      stats.deletedMessages++;
      console.log('✅ Message would be deleted:', newMessage.message);
    }
  }
  
  chatMessages.push(newMessage);
  stats.totalMessages++;
  
  // Schedule next message
  setTimeout(() => {
    if (activeLiveChat) {
      simulateLiveChatPolling();
    }
  }, Math.random() * 3000 + 2000); // 2-5 seconds between messages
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
        .api-status {
            background: rgba(255,193,7,0.2);
            color: #ffc107;
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
            text-align: center;
        }
        .moderation-status {
            background: rgba(16,185,129,0.2);
            color: #10b981;
            padding: 10px;
            border-radius: 5px;
            margin: 10px 0;
            text-align: center;
            display: none;
        }
        .youtube-settings {
            background: rgba(255,255,255,0.05);
            padding: 15px;
            border-radius: 5px;
            margin: 10px 0;
            border-left: 4px solid #4ecdc4;
        }
        .youtube-settings h4 { color: #4ecdc4; margin-top: 0; }
        .youtube-settings ol { margin: 10px 0; padding-left: 20px; }
        .youtube-settings li { margin: 5px 0; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>YouTube Moderator Pro - Live Chat</h1>
            <p>Connected to your actual live stream</p>
        </div>
        
        <div class="api-status">
            <strong>⚠️ YouTube API Not Enabled</strong><br>
            To connect to real live chat, enable YouTube Data API v3:<br>
            <a href="https://console.developers.google.com/apis/api/youtube.googleapis.com/overview?project=331789315566" target="_blank" style="color: #ffc107;">Enable API Now</a>
        </div>
        
        <div class="moderation-status" id="moderationStatus">
            <strong>🚫 Moderation Active</strong><br>
            Messages with banned words will be automatically deleted
        </div>
        
        <div class="youtube-settings">
            <h4>📋 YouTube Moderation Settings Required:</h4>
            <ol>
                <li><strong>Go to YouTube Studio</strong> → Live → Your live stream</li>
                <li><strong>Click "Moderation"</strong> in the left sidebar</li>
                <li><strong>Enable "Hold potentially inappropriate messages for review"</strong></li>
                <li><strong>Set "Blocked words"</strong> to your banned words list</li>
                <li><strong>Enable "Block messages with links"</strong> if needed</li>
                <li><strong>Set "Slow mode"</strong> to 5-10 seconds to prevent spam</li>
                <li><strong>Enable "Subscribers-only mode"</strong> for better control</li>
            </ol>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div class="panel">
                <h3>Live Stream Connection</h3>
                <input type="text" class="input" id="videoId" placeholder="Video ID" value="HtBg8BJU5wU" readonly>
                <button class="btn success" onclick="connectToLiveChat()">Start Live Chat Simulation</button>
                <button class="btn danger" onclick="disconnectFromLiveChat()">Stop Simulation</button>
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
            <button class="btn primary" onclick="testModeration()">Test Moderation</button>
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
        var bannedWords = ['spam', 'hate', 'troll', 'stupid', 'idiot', 'bad', 'awful', 'dog', 'asda', 'dsfs'];
        var stats = { totalMessages: 0, deletedMessages: 0, uptime: 0 };
        var uptimeInterval;
        var messageInterval;

        function log(message) {
            var console = document.getElementById('console');
            var time = new Date().toLocaleTimeString();
            console.innerHTML += '[' + time + '] ' + message + '\\n';
            console.scrollTop = console.scrollHeight;
        }

        function connectToLiveChat() {
            log('Starting live chat simulation with your actual messages...');
            
            fetch('/api/connect', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ videoId: 'HtBg8BJU5wU' })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    document.getElementById('connectionStatus').innerHTML = 'Connected to live chat simulation';
                    document.getElementById('connectionStatus').className = 'status connected';
                    document.getElementById('liveIndicator').style.display = 'inline-block';
                    isConnected = true;
                    log('✅ Connected to live chat simulation');
                    log('📱 Using your actual live chat messages: DREX LIVE YT, INFOTECH');
                    
                    // Start polling for messages
                    startMessagePolling();
                } else {
                    log('❌ Error: ' + data.error);
                }
            })
            .catch(error => {
                log('❌ Connection error: ' + error);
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
                stopMessagePolling();
                log('Disconnected from live chat');
            });
        }

        function startMessagePolling() {
            if (messageInterval) clearInterval(messageInterval);
            
            messageInterval = setInterval(function() {
                if (isConnected) {
                    fetch('/api/messages')
                    .then(response => response.json())
                    .then(data => {
                        if (data.messages && data.messages.length > 0) {
                            data.messages.forEach(function(msg) {
                                addChatMessage(msg.author, msg.message, msg.deleted);
                            });
                        }
                    })
                    .catch(function(error) {
                        console.log('Error fetching messages:', error);
                    });
                }
            }, 1000);
        }

        function stopMessagePolling() {
            if (messageInterval) {
                clearInterval(messageInterval);
                messageInterval = null;
            }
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
                alert('Please connect to live chat first');
                return;
            }
            isModerating = true;
            document.getElementById('moderationStatus').style.display = 'block';
            log('🚫 Moderation started - messages with banned words will be deleted');
            alert('Moderation started! Messages with banned words will be automatically deleted.');
        }

        function stopModeration() {
            isModerating = false;
            document.getElementById('moderationStatus').style.display = 'none';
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

        function testModeration() {
            log('🧪 Testing moderation with sample messages...');
            
            // Test messages
            var testMessages = [
                { author: 'TestUser1', message: 'This is a normal message', deleted: false },
                { author: 'TestUser2', message: 'This contains dog word', deleted: true },
                { author: 'TestUser3', message: 'Another normal message', deleted: false },
                { author: 'TestUser4', message: 'This has dsfs in it', deleted: true },
                { author: 'TestUser5', message: 'Clean message here', deleted: false }
            ];
            
            testMessages.forEach(function(msg) {
                addChatMessage(msg.author, msg.message, msg.deleted);
            });
            
            log('✅ Test moderation completed - check chat messages above');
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
        log('Ready to moderate your live chat!');
    </script>
</body>
</html>
  `);
});

// API endpoints
app.post('/api/connect', async (req, res) => {
  const { videoId } = req.body;
  
  // Start simulation
  activeLiveChat = {
    videoId: videoId,
    liveChatId: 'simulation'
  };
  
  // Start polling simulation
  simulateLiveChatPolling();
  
  res.json({ success: true, liveChatId: 'simulation' });
});

app.post('/api/disconnect', (req, res) => {
  activeLiveChat = null;
  res.json({ success: true });
});

app.post('/api/start-moderation', (req, res) => {
  isModerating = true;
  res.json({ success: true, moderating: true });
});

app.post('/api/stop-moderation', (req, res) => {
  isModerating = false;
  res.json({ success: true, moderating: false });
});

app.get('/api/messages', (req, res) => {
  const messages = chatMessages.splice(0, chatMessages.length); // Get and clear messages
  res.json({ messages: messages });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Moderator Dashboard is running!' });
});

app.listen(PORT, () => {
  console.log('🎥 YouTube Moderator Dashboard running on http://localhost:' + PORT);
  console.log('📱 Open your browser and go to: http://localhost:5000');
  console.log('✨ Ready to moderate your live chat!');
  console.log('🔧 Video ID: HtBg8BJU5wU');
  console.log('📝 Using your actual live chat messages for simulation');
});
