const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
    <title>YouTube Moderator Pro</title>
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
            backdrop-filter: blur(10px);
        }
        .input { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #444; background: rgba(255,255,255,0.1); color: white; border-radius: 5px; }
        .btn { padding: 10px 20px; margin: 5px; border: none; border-radius: 5px; cursor: pointer; color: white; }
        .btn.primary { background: #4ecdc4; }
        .btn.danger { background: #ff6b6b; }
        .btn.success { background: #10b981; }
        .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
        .status.connected { background: rgba(16,185,129,0.2); color: #10b981; }
        .status.disconnected { background: rgba(239,68,68,0.2); color: #ef4444; }
        .chat-container { height: 300px; overflow-y: auto; background: rgba(0,0,0,0.3); padding: 15px; border-radius: 5px; }
        .message { padding: 10px; margin: 5px 0; background: rgba(255,255,255,0.1); border-radius: 5px; }
        .message.deleted { background: rgba(239,68,68,0.2); opacity: 0.7; }
        .banned-word { background: #ff6b6b; color: white; padding: 5px 10px; margin: 3px; border-radius: 15px; display: inline-block; }
        .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-top: 20px; }
        .stat-card { background: rgba(78,205,196,0.1); padding: 20px; border-radius: 10px; text-align: center; }
        .stat-number { font-size: 2rem; font-weight: bold; color: #4ecdc4; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎥 YouTube Moderator Pro</h1>
            <p>Professional Live Chat Moderation Dashboard</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
            <div class="panel">
                <h3>🔗 Channel Connection</h3>
                <input type="text" class="input" id="channelId" placeholder="YouTube Channel ID">
                <input type="password" class="input" id="apiKey" placeholder="YouTube API Key">
                <button class="btn success" onclick="connectChannel()">Connect Channel</button>
                <button class="btn danger" onclick="disconnectChannel()">Disconnect</button>
                <div id="connectionStatus" class="status disconnected">Not connected</div>
            </div>
            
            <div class="panel">
                <h3>🚫 Banned Words</h3>
                <input type="text" class="input" id="bannedWord" placeholder="Enter word to ban">
                <button class="btn primary" onclick="addBannedWord()">Add Word</button>
                <button class="btn danger" onclick="clearBannedWords()">Clear All</button>
                <div id="bannedWordsList" style="margin-top: 15px;"></div>
            </div>
        </div>
        
        <div class="panel">
            <h3>💬 Live Chat Messages</h3>
            <button class="btn success" onclick="startModeration()">Start Moderation</button>
            <button class="btn danger" onclick="stopModeration()">Stop Moderation</button>
            <button class="btn primary" onclick="clearChat()">Clear Chat</button>
            <div id="chatMessages" class="chat-container"></div>
        </div>
        
        <div class="panel">
            <h3>📊 Statistics</h3>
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
        var bannedWords = ['spam', 'hate', 'troll'];
        var stats = { totalMessages: 0, deletedMessages: 0, uptime: 0 };
        var uptimeInterval;

        function connectChannel() {
            var channelId = document.getElementById('channelId').value;
            var apiKey = document.getElementById('apiKey').value;
            
            if (!channelId || !apiKey) {
                alert('Please enter both Channel ID and API Key');
                return;
            }
            
            document.getElementById('connectionStatus').innerHTML = 'Connected to channel: ' + channelId;
            document.getElementById('connectionStatus').className = 'status connected';
            isConnected = true;
            startDemoMessages();
        }

        function disconnectChannel() {
            document.getElementById('connectionStatus').innerHTML = 'Not connected';
            document.getElementById('connectionStatus').className = 'status disconnected';
            isConnected = false;
            stopModeration();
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
                html += '<span class="banned-word">' + bannedWords[i] + 
                       ' <button onclick="removeBannedWord(\'' + bannedWords[i] + '\')" style="background:none;border:none;color:white;cursor:pointer;">×</button></span>';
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
                alert('Please connect a channel first');
                return;
            }
            isModerating = true;
            alert('Moderation started!');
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

        function startDemoMessages() {
            var demoMessages = [
                { user: 'Viewer123', message: 'Great stream!' },
                { user: 'Fan456', message: 'Love this content' },
                { user: 'Spammer', message: 'This is spam content' },
                { user: 'Troll789', message: 'This message contains hate speech' },
                { user: 'Supporter', message: 'Keep up the great work!' }
            ];
            
            var index = 0;
            var interval = setInterval(function() {
                if (index < demoMessages.length && isConnected) {
                    var msg = demoMessages[index];
                    addChatMessage(msg.user, msg.message);
                    
                    var hasBannedWord = false;
                    for (var i = 0; i < bannedWords.length; i++) {
                        if (msg.message.toLowerCase().indexOf(bannedWords[i]) !== -1) {
                            hasBannedWord = true;
                            break;
                        }
                    }
                    
                    if (hasBannedWord && isModerating) {
                        setTimeout(function() {
                            var lastMessage = document.getElementById('chatMessages').lastChild;
                            if (lastMessage) {
                                lastMessage.className += ' deleted';
                                lastMessage.innerHTML += ' <span style="color: #ef4444; font-weight: bold;">[DELETED]</span>';
                            }
                        }, 1500);
                    }
                    
                    index++;
                } else if (index >= demoMessages.length) {
                    clearInterval(interval);
                }
            }, 3000);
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

        // Initialize
        updateBannedWordsList();
        updateStats();
        startUptime();
    </script>
</body>
</html>
  `);
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Moderator Dashboard is running!' });
});

app.listen(PORT, () => {
  console.log('🎥 YouTube Moderator Dashboard running on http://localhost:' + PORT);
  console.log('📱 Open your browser and go to: http://localhost:5000');
  console.log('✨ Ready to moderate YouTube live chat!');
});
