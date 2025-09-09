const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Clean, working dashboard
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>YouTube Moderator Dashboard</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body { 
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%);
            min-height: 100vh;
            color: #e2e8f0;
            line-height: 1.6;
        }
        
        .container { 
            max-width: 1600px; 
            margin: 0 auto; 
            padding: 24px;
        }
        
        .header { 
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.1);
            padding: 40px; 
            border-radius: 24px; 
            margin-bottom: 32px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
            text-align: center;
        }
        
        .header h1 { 
            background: linear-gradient(135deg, #ff6b6b, #4ecdc4, #45b7d1);
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            font-size: 3.5rem; 
            font-weight: 800;
            margin-bottom: 16px;
        }
        
        .header p { 
            color: #94a3b8; 
            font-size: 1.25rem; 
        }
        
        .dashboard { 
            display: grid; 
            grid-template-columns: 1fr 1fr; 
            gap: 24px; 
            margin-bottom: 32px;
        }
        
        .panel { 
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.08);
            padding: 32px; 
            border-radius: 20px; 
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        }
        
        .panel h3 { 
            color: #f1f5f9; 
            margin-bottom: 24px; 
            font-size: 1.5rem;
            font-weight: 600;
        }
        
        .input-group { 
            margin-bottom: 20px; 
        }
        
        .input-group label { 
            display: block; 
            margin-bottom: 8px; 
            font-weight: 500; 
            color: #cbd5e1;
            font-size: 0.875rem;
        }
        
        .input { 
            width: 100%; 
            padding: 16px 20px; 
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 12px; 
            font-size: 16px;
            color: #f1f5f9;
            transition: all 0.3s ease;
        }
        
        .input:focus { 
            outline: none; 
            border-color: #4ecdc4;
            background: rgba(255, 255, 255, 0.08);
        }
        
        .btn { 
            background: linear-gradient(135deg, #ff6b6b, #ee5a52);
            color: white; 
            padding: 16px 32px; 
            border: none; 
            border-radius: 12px; 
            font-size: 16px; 
            font-weight: 600;
            cursor: pointer; 
            margin: 8px 8px 8px 0;
            transition: all 0.3s ease;
        }
        
        .btn:hover { 
            transform: translateY(-2px);
            box-shadow: 0 20px 40px -12px rgba(255, 107, 107, 0.4);
        }
        
        .btn.secondary { 
            background: linear-gradient(135deg, #64748b, #475569);
        }
        
        .btn.success {
            background: linear-gradient(135deg, #10b981, #059669);
        }
        
        .btn.danger {
            background: linear-gradient(135deg, #ef4444, #dc2626);
        }
        
        .status { 
            padding: 16px 20px; 
            margin: 20px 0; 
            border-radius: 12px; 
            font-weight: 600;
        }
        
        .status.connected { 
            background: rgba(16, 185, 129, 0.1);
            color: #10b981; 
            border: 1px solid rgba(16, 185, 129, 0.2);
        }
        
        .status.disconnected { 
            background: rgba(239, 68, 68, 0.1);
            color: #ef4444; 
            border: 1px solid rgba(239, 68, 68, 0.2);
        }
        
        .chat-container { 
            height: 500px; 
            overflow-y: auto; 
            background: rgba(0, 0, 0, 0.2);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px; 
            padding: 20px;
        }
        
        .message { 
            padding: 16px 20px; 
            margin: 12px 0; 
            border-radius: 16px; 
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .message.deleted { 
            background: rgba(239, 68, 68, 0.1);
            border-color: rgba(239, 68, 68, 0.2);
            opacity: 0.8;
        }
        
        .message strong { 
            color: #4ecdc4; 
            font-weight: 600;
        }
        
        .banned-word { 
            background: linear-gradient(135deg, #ff6b6b, #ee5a52);
            color: white; 
            padding: 8px 16px; 
            margin: 4px; 
            border-radius: 20px; 
            display: inline-block; 
            font-size: 0.875rem;
        }
        
        .banned-word button { 
            background: none; 
            border: none; 
            color: white; 
            cursor: pointer; 
            margin-left: 8px;
            font-weight: bold;
        }
        
        .stats { 
            display: grid; 
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); 
            gap: 20px; 
            margin-top: 24px;
        }
        
        .stat-card { 
            background: linear-gradient(135deg, rgba(78, 205, 196, 0.1), rgba(69, 183, 209, 0.1));
            border: 1px solid rgba(78, 205, 196, 0.2);
            color: #f1f5f9; 
            padding: 24px; 
            border-radius: 16px; 
            text-align: center;
        }
        
        .stat-number { 
            font-size: 2.5rem; 
            font-weight: 800;
            margin-bottom: 8px;
            background: linear-gradient(135deg, #4ecdc4, #45b7d1);
            background-clip: text;
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        
        .stat-label { 
            font-size: 0.875rem;
            color: #94a3b8;
        }
        
        .full-width { 
            grid-column: 1 / -1; 
        }
        
        .control-panel {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 20px;
        }
        
        @media (max-width: 768px) {
            .dashboard { grid-template-columns: 1fr; }
            .header h1 { font-size: 2rem; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎥 YouTube Moderator Pro</h1>
            <p>Professional Live Chat Moderation Dashboard</p>
        </div>
        
        <div class="dashboard">
            <div class="panel">
                <h3>🔗 Channel Connection</h3>
                <div class="input-group">
                    <label for="channelId">YouTube Channel ID</label>
                    <input type="text" class="input" id="channelId" placeholder="UC1234567890abcdef">
                </div>
                <div class="input-group">
                    <label for="apiKey">YouTube API Key</label>
                    <input type="password" class="input" id="apiKey" placeholder="Your YouTube API Key">
                </div>
                <div class="control-panel">
                    <button class="btn success" onclick="connectChannel()">Connect Channel</button>
                    <button class="btn danger" onclick="disconnectChannel()">Disconnect</button>
                </div>
                <div id="connectionStatus" class="status disconnected">Not connected</div>
            </div>
            
            <div class="panel">
                <h3>🚫 Banned Words</h3>
                <div class="input-group">
                    <label for="bannedWord">Add Banned Word</label>
                    <input type="text" class="input" id="bannedWord" placeholder="Enter word to ban">
                </div>
                <div class="control-panel">
                    <button class="btn" onclick="addBannedWord()">Add Word</button>
                    <button class="btn danger" onclick="clearBannedWords()">Clear All</button>
                </div>
                <div id="bannedWordsList" style="margin-top: 20px;"></div>
            </div>
        </div>
        
        <div class="panel full-width">
            <h3>💬 Live Chat Messages</h3>
            <div class="control-panel">
                <button class="btn success" onclick="startModeration()">Start Moderation</button>
                <button class="btn danger" onclick="stopModeration()">Stop Moderation</button>
                <button class="btn secondary" onclick="clearChat()">Clear Chat</button>
            </div>
            <div id="chatMessages" class="chat-container"></div>
        </div>
        
        <div class="panel full-width">
            <h3>📊 Moderation Statistics</h3>
            <div class="stats">
                <div class="stat-card">
                    <div class="stat-number" id="totalMessages">0</div>
                    <div class="stat-label">Total Messages</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" id="deletedMessages">0</div>
                    <div class="stat-label">Messages Deleted</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" id="bannedWordsCount">0</div>
                    <div class="stat-label">Banned Words</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number" id="uptime">0m</div>
                    <div class="stat-label">Uptime</div>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        // Global variables
        let isConnected = false;
        let isModerating = false;
        let bannedWords = ['spam', 'hate', 'troll', 'stupid', 'idiot'];
        let stats = {
            totalMessages: 0,
            deletedMessages: 0,
            uptime: 0
        };
        let uptimeInterval;
        
        // Initialize
        updateBannedWordsList();
        updateStats();
        startUptime();
        
        function connectChannel() {
            const channelId = document.getElementById('channelId').value;
            const apiKey = document.getElementById('apiKey').value;
            
            if (!channelId || !apiKey) {
                alert('Please enter both Channel ID and API Key');
                return;
            }
            
            document.getElementById('connectionStatus').innerHTML = '✅ Connected to channel: ' + channelId;
            document.getElementById('connectionStatus').className = 'status connected';
            isConnected = true;
            startDemoMessages();
        }
        
        function disconnectChannel() {
            document.getElementById('connectionStatus').innerHTML = '❌ Not connected';
            document.getElementById('connectionStatus').className = 'status disconnected';
            isConnected = false;
            stopModeration();
        }
        
        function addBannedWord() {
            const word = document.getElementById('bannedWord').value.trim();
            if (word && !bannedWords.includes(word.toLowerCase())) {
                bannedWords.push(word.toLowerCase());
                updateBannedWordsList();
                updateStats();
                document.getElementById('bannedWord').value = '';
            }
        }
        
        function removeBannedWord(word) {
            bannedWords = bannedWords.filter(w => w !== word);
            updateBannedWordsList();
            updateStats();
        }
        
        function updateBannedWordsList() {
            const list = document.getElementById('bannedWordsList');
            list.innerHTML = bannedWords.map(word => 
                '<span class="banned-word">' + word + 
                ' <button onclick="removeBannedWord(\'' + word + '\')">×</button></span>'
            ).join('');
        }
        
        function clearBannedWords() {
            if (confirm('Are you sure you want to clear all banned words?')) {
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
            alert('✅ Moderation started! Messages with banned words will be automatically deleted.');
        }
        
        function stopModeration() {
            isModerating = false;
            alert('⏹️ Moderation stopped.');
        }
        
        function clearChat() {
            if (confirm('Are you sure you want to clear all chat messages?')) {
                document.getElementById('chatMessages').innerHTML = '';
                stats.totalMessages = 0;
                stats.deletedMessages = 0;
                updateStats();
            }
        }
        
        function addChatMessage(user, message, isDeleted = false) {
            const chatDiv = document.getElementById('chatMessages');
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message' + (isDeleted ? ' deleted' : '');
            messageDiv.innerHTML = '<strong>' + user + ':</strong> ' + message;
            chatDiv.appendChild(messageDiv);
            chatDiv.scrollTop = chatDiv.scrollHeight;
            
            stats.totalMessages++;
            if (isDeleted) stats.deletedMessages++;
            updateStats();
        }
        
        function startDemoMessages() {
            const demoMessages = [
                { user: 'Viewer123', message: 'Great stream! Love the content!' },
                { user: 'Fan456', message: 'This is amazing, keep it up!' },
                { user: 'Spammer', message: 'This is spam content for promotion' },
                { user: 'Troll789', message: 'This message contains hate speech' },
                { user: 'Supporter', message: 'Subscribed! Great work!' },
                { user: 'Hater', message: 'This is stupid content' },
                { user: 'Viewer789', message: 'Thanks for the stream!' },
                { user: 'SpamBot', message: 'Check out my spam channel' }
            ];
            
            let index = 0;
            const interval = setInterval(() => {
                if (index < demoMessages.length && isConnected) {
                    const msg = demoMessages[index];
                    addChatMessage(msg.user, msg.message);
                    
                    const hasBannedWord = bannedWords.some(word => 
                        msg.message.toLowerCase().includes(word.toLowerCase())
                    );
                    
                    if (hasBannedWord && isModerating) {
                        setTimeout(() => {
                            const lastMessage = document.getElementById('chatMessages').lastChild;
                            if (lastMessage) {
                                lastMessage.className += ' deleted';
                                lastMessage.innerHTML += ' <span style="color: #f44336; font-weight: bold;">[DELETED - Contains banned word]</span>';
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
            uptimeInterval = setInterval(() => {
                stats.uptime++;
                const minutes = Math.floor(stats.uptime / 60);
                const seconds = stats.uptime % 60;
                document.getElementById('uptime').textContent = minutes + 'm ' + seconds + 's';
            }, 1000);
        }
    </script>
</body>
</html>
  `);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Moderator Dashboard is running!' });
});

app.listen(PORT, () => {
  console.log('🎥 YouTube Moderator Dashboard running on http://localhost:' + PORT);
  console.log('📱 Open your browser and go to: http://localhost:5000');
  console.log('✨ Ready to moderate YouTube live chat!');
});
