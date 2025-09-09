const authService = require('./authService');

function initializeSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id}`);

    // Send connection status
    socket.emit('connection:status', { 
      status: 'connected',
      timestamp: new Date().toISOString()
    });

    // Handle authentication check
    socket.on('auth:check', async () => {
      try {
        const isAuthenticated = await authService.isAuthenticated();
        socket.emit('auth:status', { 
          authenticated: isAuthenticated,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        socket.emit('auth:status', { 
          authenticated: false,
          error: error.message,
          timestamp: new Date().toISOString()
        });
      }
    });

    // Handle user info request
    socket.on('user:info', async () => {
      try {
        const userInfo = await authService.getUserInfo();
        socket.emit('user:info', userInfo);
      } catch (error) {
        socket.emit('user:error', { error: error.message });
      }
    });

    // Handle manual moderation
    socket.on('moderate:manual', async (data) => {
      try {
        const { messageId, action } = data;
        const { manualModeration } = require('./chatPoller');
        
        const result = await manualModeration(messageId, action, io);
        socket.emit('moderate:result', result);
      } catch (error) {
        socket.emit('moderate:error', { error: error.message });
      }
    });

    // Handle client disconnect
    socket.on('disconnect', () => {
      console.log(`🔌 Client disconnected: ${socket.id}`);
    });
  });

  // Broadcast system status periodically
  setInterval(() => {
    io.emit('system:status', {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage()
    });
  }, 30000); // Every 30 seconds
}

module.exports = { initializeSocketHandlers };
