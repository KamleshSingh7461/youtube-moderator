const express = require('express');
const Channel = require('../models/Channel');
const { authenticateToken, checkSubscription, checkFeature } = require('../middleware/auth');
const authService = require('../services/authService');
const router = express.Router();

// Get user's channels
router.get('/', authenticateToken, async (req, res) => {
  try {
    const channels = await Channel.find({ 
      user: req.user._id, 
      isActive: true 
    }).sort({ createdAt: -1 });
    
    res.json({ channels });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get specific channel
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const channel = await Channel.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    res.json({ channel });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new YouTube channel
router.post('/', authenticateToken, checkSubscription('basic'), async (req, res) => {
  try {
    const { youtubeChannelId, youtubeChannelName, youtubeChannelUrl, thumbnail } = req.body;
    
    // Check channel limit
    const features = req.user.getFeatures();
    const currentChannelCount = await Channel.countDocuments({ 
      user: req.user._id, 
      isActive: true 
    });
    
    if (features.maxChannels !== -1 && currentChannelCount >= features.maxChannels) {
      return res.status(403).json({ 
        error: 'Channel limit reached',
        maxChannels: features.maxChannels,
        currentChannels: currentChannelCount
      });
    }
    
    // Check if channel already exists
    const existingChannel = await Channel.findOne({ 
      user: req.user._id, 
      youtubeChannelId 
    });
    
    if (existingChannel) {
      return res.status(400).json({ error: 'Channel already added' });
    }
    
    // Create new channel
    const channel = new Channel({
      user: req.user._id,
      youtubeChannelId,
      youtubeChannelName,
      youtubeChannelUrl,
      thumbnail
    });
    
    await channel.save();
    
    res.status(201).json({ channel });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update channel settings
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { settings } = req.body;
    
    const channel = await Channel.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { settings } },
      { new: true }
    );
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    res.json({ channel });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Connect YouTube account (OAuth)
router.post('/:id/connect', authenticateToken, async (req, res) => {
  try {
    const channel = await Channel.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    // Generate OAuth URL for this specific channel
    const authUrl = authService.getAuthUrlForChannel(channel._id);
    
    res.json({ authUrl });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Handle OAuth callback for channel
router.post('/:id/callback', authenticateToken, async (req, res) => {
  try {
    const { code } = req.body;
    const channel = await Channel.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    // Exchange code for tokens
    const tokens = await authService.getTokensFromCode(code);
    
    // Save tokens to channel
    channel.tokens = {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiryDate: tokens.expiry_date,
      scope: tokens.scope
    };
    
    await channel.save();
    
    res.json({ success: true, message: 'YouTube account connected successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Disconnect YouTube account
router.delete('/:id/disconnect', authenticateToken, async (req, res) => {
  try {
    const channel = await Channel.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $unset: { tokens: 1 } },
      { new: true }
    );
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    res.json({ success: true, message: 'YouTube account disconnected' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Remove channel
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const channel = await Channel.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isActive: false },
      { new: true }
    );
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    res.json({ success: true, message: 'Channel removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get channel statistics
router.get('/:id/stats', authenticateToken, async (req, res) => {
  try {
    const channel = await Channel.findOne({ 
      _id: req.params.id, 
      user: req.user._id 
    });
    
    if (!channel) {
      return res.status(404).json({ error: 'Channel not found' });
    }
    
    // Get message count for this channel
    const Message = require('../models/Message');
    const ActionLog = require('../models/ActionLog');
    
    const [messageCount, actionCount] = await Promise.all([
      Message.countDocuments({ channel: channel._id }),
      ActionLog.countDocuments({ channel: channel._id })
    ]);
    
    res.json({
      stats: {
        ...channel.stats,
        totalMessages: messageCount,
        totalActions: actionCount,
        lastActivity: channel.stats.lastActivity
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
