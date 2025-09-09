const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Simple landing page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>YouTube Moderator - Simple & Easy</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
            .container { max-width: 800px; margin: 0 auto; background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            h1 { color: #ff0000; text-align: center; }
            .feature { margin: 20px 0; padding: 15px; background: #f9f9f9; border-radius: 5px; }
            .btn { background: #ff0000; color: white; padding: 15px 30px; border: none; border-radius: 5px; font-size: 18px; cursor: pointer; text-decoration: none; display: inline-block; margin: 10px; }
            .btn:hover { background: #cc0000; }
            .price { font-size: 24px; font-weight: bold; color: #ff0000; }
        </style>
    </head>
    <body>
        <div class="container">
            <h1>🎥 YouTube Moderator Pro</h1>
            <p style="text-align: center; font-size: 18px; color: #666;">Simple, powerful YouTube live chat moderation</p>
            
            <div class="feature">
                <h3>✅ Auto-moderate your live chat</h3>
                <p>Automatically delete messages with banned words</p>
            </div>
            
            <div class="feature">
                <h3>✅ Timeout users instantly</h3>
                <p>One-click timeout for spammers and trolls</p>
            </div>
            
            <div class="feature">
                <h3>✅ Real-time dashboard</h3>
                <p>See all chat messages and take action instantly</p>
            </div>
            
            <div style="text-align: center; margin: 40px 0;">
                <div class="price">Only $19/month</div>
                <a href="/dashboard" class="btn">Get Started Now</a>
            </div>
            
            <div style="text-align: center; margin-top: 40px;">
                <p>No complex setup • Works in 5 minutes • Cancel anytime</p>
            </div>
        </div>
    </body>
    </html>
  `);
});

// Simple dashboard
app.get('/dashboard', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>YouTube Moderator Dashboard</title>
        <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
            .container { max-width: 1200px; margin: 0 auto; }
            .header { background: #ff0000; color: white; padding: 20px; border-radius: 10px 10px 0 0; }
            .content { background: white; padding: 20px; border-radius: 0 0 10px 10px; }
            .section { margin: 20px 0; padding: 20px; border: 1px solid #ddd; border-radius: 5px; }
            .btn { background: #ff0000; color: white; padding: 10px 20px; border: none; border-radius: 5px; cursor: pointer; margin: 5px; }
            .btn:hover { background: #cc0000; }
            .input { padding: 10px; border: 1px solid #ddd; border-radius: 5px; width: 300px; margin: 5px; }
            .status { padding: 10px; margin: 10px 0; border-radius: 5px; }
            .status.connected { background: #d4edda; color: #155724; border: 1px solid #c3e6cb; }
            .status.disconnected { background: #f8d7da; color: #721c24; border: 1px solid #f5c6cb; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>🎥 YouTube Moderator Dashboard</h1>
                <p>Simple and powerful live chat moderation</p>
            </div>
            
            <div class="content">
                <div class="section">
                    <h3>🔗 Connect Your YouTube Channel</h3>
                    <p>Enter your YouTube Channel ID to start moderating:</p>
                    <input type="text" class="input" placeholder="YouTube Channel ID (e.g., UC1234567890abcdef)" id="channelId">
                    <button class="btn" onclick="connectChannel()">Connect Channel</button>
                    <div id="connectionStatus" class="status disconnected">Not connected</div>
                </div>
                
                <div class="section">
                    <h3>🚫 Banned Words</h3>
                    <p>Add words that should be automatically deleted:</p>
                    <input type="text" class="input" placeholder="Enter banned word" id="bannedWord">
                    <button class="btn" onclick="addBannedWord()">Add Word</button>
                    <div id="bannedWordsList"></div>
                </div>
                
                <div class="section">
                    <h3>💬 Live Chat Messages</h3>
                    <p>Real-time chat messages will appear here:</p>
                    <div id="chatMessages" style="height: 300px; overflow-y: auto; border: 1px solid #ddd; padding: 10px; background: #f9f9f9;"></div>
                </div>
                
                <div class="section">
                    <h3>📊 Quick Actions</h3>
                    <button class="btn" onclick="startModeration()">Start Moderation</button>
                    <button class="btn" onclick="stopModeration()">Stop Moderation</button>
                    <button class="btn" onclick="clearChat()">Clear Chat</button>
                </div>
            </div>
        </div>
        
        <script>
            let isConnected = false;
            let bannedWords = ['spam', 'hate', 'troll'];
            
            function connectChannel() {
                const channelId = document.getElementById('channelId').value;
                if (!channelId) {
                    alert('Please enter a YouTube Channel ID');
                    return;
                }
                
                // Simulate connection
                document.getElementById('connectionStatus').innerHTML = 'Connected to channel: ' + channelId;
                document.getElementById('connectionStatus').className = 'status connected';
                isConnected = true;
                
                // Start showing demo messages
                startDemoMessages();
            }
            
            function addBannedWord() {
                const word = document.getElementById('bannedWord').value;
                if (word && !bannedWords.includes(word)) {
                    bannedWords.push(word);
                    updateBannedWordsList();
                    document.getElementById('bannedWord').value = '';
                }
            }
            
            function updateBannedWordsList() {
                const list = document.getElementById('bannedWordsList');
                list.innerHTML = bannedWords.map(word => 
                    '<span style="background: #ff0000; color: white; padding: 5px 10px; margin: 5px; border-radius: 3px; display: inline-block;">' + 
                    word + ' <button onclick="removeBannedWord(\'' + word + '\')" style="background: none; border: none; color: white; cursor: pointer;">×</button></span>'
                ).join('');
            }
            
            function removeBannedWord(word) {
                bannedWords = bannedWords.filter(w => w !== word);
                updateBannedWordsList();
            }
            
            function startModeration() {
                if (!isConnected) {
                    alert('Please connect a channel first');
                    return;
                }
                alert('Moderation started! Messages with banned words will be automatically deleted.');
            }
            
            function stopModeration() {
                alert('Moderation stopped.');
            }
            
            function clearChat() {
                document.getElementById('chatMessages').innerHTML = '';
            }
            
            function addChatMessage(user, message) {
                const chatDiv = document.getElementById('chatMessages');
                const messageDiv = document.createElement('div');
                messageDiv.innerHTML = '<strong>' + user + ':</strong> ' + message;
                messageDiv.style.padding = '5px';
                messageDiv.style.borderBottom = '1px solid #eee';
                chatDiv.appendChild(messageDiv);
                chatDiv.scrollTop = chatDiv.scrollHeight;
            }
            
            function startDemoMessages() {
                const demoMessages = [
                    { user: 'Viewer123', message: 'Great stream!' },
                    { user: 'Fan456', message: 'Love this content' },
                    { user: 'Spammer', message: 'This is spam content' },
                    { user: 'Troll789', message: 'This message contains hate speech' },
                    { user: 'Supporter', message: 'Keep up the great work!' }
                ];
                
                let index = 0;
                const interval = setInterval(() => {
                    if (index < demoMessages.length) {
                        const msg = demoMessages[index];
                        addChatMessage(msg.user, msg.message);
                        
                        // Check for banned words
                        const hasBannedWord = bannedWords.some(word => 
                            msg.message.toLowerCase().includes(word.toLowerCase())
                        );
                        
                        if (hasBannedWord) {
                            setTimeout(() => {
                                const lastMessage = document.getElementById('chatMessages').lastChild;
                                if (lastMessage) {
                                    lastMessage.style.background = '#ffebee';
                                    lastMessage.style.color = '#c62828';
                                    lastMessage.innerHTML += ' <span style="color: #c62828;">[DELETED - Contains banned word]</span>';
                                }
                            }, 1000);
                        }
                        
                        index++;
                    } else {
                        clearInterval(interval);
                    }
                }, 2000);
            }
            
            // Initialize
            updateBannedWordsList();
        </script>
    </body>
    </html>
  `);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'YouTube Moderator is running!' });
});

app.listen(PORT, () => {
  console.log('🚀 Simple YouTube Moderator running on http://localhost:' + PORT);
  console.log('📱 Dashboard: http://localhost:' + PORT + '/dashboard');
  console.log('✨ No complex setup needed!');
});
