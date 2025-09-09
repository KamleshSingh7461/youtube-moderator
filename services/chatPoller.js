const cron = require('node-cron');
const authService = require('./authService');
const Message = require('../models/Message');
const BannedWord = require('../models/BannedWord');
const ActionLog = require('../models/ActionLog');

let pollingJob = null;
let liveChatId = null;
let nextPageToken = null;

// Start chat polling
function startChatPolling(io) {
  console.log('🔄 Starting chat polling...');
  
  // Poll every 2 seconds
  pollingJob = cron.schedule('*/2 * * * * *', async () => {
    try {
      await pollChatMessages(io);
    } catch (error) {
      console.error('❌ Chat polling error:', error);
    }
  });
}

// Stop chat polling
function stopChatPolling() {
  if (pollingJob) {
    pollingJob.stop();
    pollingJob = null;
    console.log('⏹️ Chat polling stopped');
  }
}

// Poll chat messages
async function pollChatMessages(io) {
  try {
    const youtube = await authService.getYouTubeService();
    
    // Get active broadcast if we don't have liveChatId
    if (!liveChatId) {
      await getActiveBroadcast(youtube);
      if (!liveChatId) {
        return; // No active broadcast
      }
    }

    // Fetch chat messages
    const response = await youtube.liveChatMessages.list({
      liveChatId: liveChatId,
      part: 'snippet,authorDetails',
      pageToken: nextPageToken,
      maxResults: 200
    });

    const messages = response.data.items || [];
    nextPageToken = response.data.nextPageToken;

    // Process each message
    for (const message of messages) {
      await processMessage(message, io);
    }

    // Emit polling status
    io.emit('polling:status', {
      liveChatId,
      messageCount: messages.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error polling chat messages:', error);
    
    // If it's an auth error, reset liveChatId to retry auth
    if (error.message.includes('unauthorized') || error.message.includes('invalid_grant')) {
      liveChatId = null;
      nextPageToken = null;
    }
  }
}

// Get active broadcast
async function getActiveBroadcast(youtube) {
  try {
    const response = await youtube.liveBroadcasts.list({
      part: 'snippet,contentDetails',
      broadcastStatus: 'active',
      maxResults: 1
    });

    if (response.data.items && response.data.items.length > 0) {
      const broadcast = response.data.items[0];
      liveChatId = broadcast.snippet.liveChatId;
      console.log(`✅ Found active broadcast: ${broadcast.snippet.title}`);
      console.log(`📺 Live Chat ID: ${liveChatId}`);
    } else {
      console.log('⚠️ No active broadcast found');
    }
  } catch (error) {
    console.error('❌ Error getting active broadcast:', error);
  }
}

// Process individual message
async function processMessage(message, io) {
  try {
    const messageData = {
      _id: message.id,
      live_chat_id: liveChatId,
      author: {
        channel_id: message.authorDetails.channelId,
        display_name: message.authorDetails.displayName,
        is_moderator: message.authorDetails.isChatModerator || false,
        is_owner: message.authorDetails.isChatOwner || false,
        is_sponsor: message.authorDetails.isChatSponsor || false
      },
      message_text: message.snippet.displayMessage,
      published_at: new Date(message.snippet.publishedAt),
      raw: message
    };

    // Check if message already exists
    const existingMessage = await Message.findById(message.id);
    if (existingMessage) {
      return; // Message already processed
    }

    // Save message to database
    const savedMessage = await Message.create(messageData);

    // Emit new message to dashboard
    io.emit('message:new', savedMessage);

    // Run moderation check
    await checkModeration(savedMessage, io);

  } catch (error) {
    console.error('❌ Error processing message:', error);
  }
}

// Check message for moderation
async function checkModeration(message, io) {
  try {
    const bannedWords = await BannedWord.find({});
    
    for (const bannedWord of bannedWords) {
      const text = bannedWord.case_sensitive ? message.message_text : message.message_text.toLowerCase();
      const word = bannedWord.case_sensitive ? bannedWord.word : bannedWord.word.toLowerCase();
      
      if (text.includes(word)) {
        console.log(`🚨 Moderation triggered: "${bannedWord.word}" in message from ${message.author.display_name}`);
        
        // Take action based on severity
        await takeModerationAction(message, bannedWord, io);
        break; // Only take one action per message
      }
    }
  } catch (error) {
    console.error('❌ Error checking moderation:', error);
  }
}

// Take moderation action
async function takeModerationAction(message, bannedWord, io) {
  try {
    const youtube = await authService.getYouTubeService();
    
    // Update message status
    message.action_taken = bannedWord.severity;
    await message.save();

    // Log the action
    const actionLog = await ActionLog.create({
      user_channel_id: message.author.channel_id,
      user_display_name: message.author.display_name,
      action: bannedWord.severity,
      reason: `Banned word: "${bannedWord.word}"`,
      message_id: message._id,
      message_text: message.message_text,
      duration: bannedWord.severity === 'timeout' ? 300 : undefined
    });

    // Emit action log to dashboard
    io.emit('action:log', actionLog);

    // Take YouTube API action
    switch (bannedWord.severity) {
      case 'delete':
        await deleteMessage(youtube, message._id);
        break;
      case 'timeout':
        await deleteMessage(youtube, message._id);
        await timeoutUser(youtube, message.author.channel_id, 300);
        break;
      case 'ban':
        await deleteMessage(youtube, message._id);
        await banUser(youtube, message.author.channel_id);
        break;
    }

    // Emit updated message to dashboard
    io.emit('message:updated', message);

  } catch (error) {
    console.error('❌ Error taking moderation action:', error);
  }
}

// Delete message via YouTube API
async function deleteMessage(youtube, messageId) {
  try {
    await youtube.liveChatMessages.delete({
      id: messageId
    });
    console.log(`🗑️ Deleted message: ${messageId}`);
  } catch (error) {
    console.error('❌ Error deleting message:', error);
  }
}

// Timeout user via YouTube API
async function timeoutUser(youtube, channelId, durationSeconds) {
  try {
    await youtube.liveChatBans.insert({
      part: 'snippet',
      resource: {
        snippet: {
          liveChatId: liveChatId,
          bannedUserDetails: {
            channelId: channelId
          },
          banDurationSeconds: durationSeconds
        }
      }
    });
    console.log(`⏱️ Timed out user: ${channelId} for ${durationSeconds}s`);
  } catch (error) {
    console.error('❌ Error timing out user:', error);
  }
}

// Ban user via YouTube API
async function banUser(youtube, channelId) {
  try {
    await youtube.liveChatBans.insert({
      part: 'snippet',
      resource: {
        snippet: {
          liveChatId: liveChatId,
          bannedUserDetails: {
            channelId: channelId
          }
        }
      }
    });
    console.log(`🚫 Banned user: ${channelId}`);
  } catch (error) {
    console.error('❌ Error banning user:', error);
  }
}

// Manual moderation actions
async function manualModeration(messageId, action, io) {
  try {
    const message = await Message.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    const youtube = await authService.getYouTubeService();

    // Update message status
    message.action_taken = action;
    await message.save();

    // Log the action
    const actionLog = await ActionLog.create({
      user_channel_id: message.author.channel_id,
      user_display_name: message.author.display_name,
      action: action,
      reason: 'Manual moderation',
      message_id: message._id,
      message_text: message.message_text,
      duration: action === 'timeout' ? 300 : undefined
    });

    // Emit action log to dashboard
    io.emit('action:log', actionLog);

    // Take YouTube API action
    switch (action) {
      case 'delete':
        await deleteMessage(youtube, messageId);
        break;
      case 'timeout':
        await deleteMessage(youtube, messageId);
        await timeoutUser(youtube, message.author.channel_id, 300);
        break;
      case 'ban':
        await deleteMessage(youtube, messageId);
        await banUser(youtube, message.author.channel_id);
        break;
    }

    // Emit updated message to dashboard
    io.emit('message:updated', message);

    return { success: true, message: 'Moderation action completed' };

  } catch (error) {
    console.error('❌ Error in manual moderation:', error);
    throw error;
  }
}

module.exports = {
  startChatPolling,
  stopChatPolling,
  manualModeration
};
