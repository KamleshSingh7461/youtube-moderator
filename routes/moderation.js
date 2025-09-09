const express = require('express');
const { manualModeration } = require('../services/chatPoller');
const Message = require('../models/Message');
const ActionLog = require('../models/ActionLog');
const router = express.Router();

// Manual moderation action
router.post('/:messageId', async (req, res) => {
  try {
    const { messageId } = req.params;
    const { action } = req.body;

    if (!action || !['delete', 'timeout', 'ban'].includes(action)) {
      return res.status(400).json({ 
        error: 'Valid action is required (delete, timeout, ban)' 
      });
    }

    // Get the io instance from app locals
    const io = req.app.get('io');
    
    const result = await manualModeration(messageId, action, io);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get moderation statistics
router.get('/stats', async (req, res) => {
  try {
    const messageStats = await Message.aggregate([
      {
        $group: {
          _id: '$action_taken',
          count: { $sum: 1 }
        }
      }
    ]);

    const actionStats = await ActionLog.aggregate([
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalMessages = await Message.countDocuments();
    const moderatedMessages = await Message.countDocuments({
      action_taken: { $ne: 'none' }
    });

    res.json({
      messages: {
        total: totalMessages,
        moderated: moderatedMessages,
        byAction: messageStats.reduce((acc, stat) => {
          acc[stat._id] = stat.count;
          return acc;
        }, {})
      },
      actions: actionStats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get user moderation history
router.get('/user/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const [messages, actions] = await Promise.all([
      Message.find({ 'author.channel_id': channelId })
        .sort({ published_at: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      ActionLog.find({ user_channel_id: channelId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .lean()
    ]);

    const totalMessages = await Message.countDocuments({ 'author.channel_id': channelId });
    const totalActions = await ActionLog.countDocuments({ user_channel_id: channelId });

    res.json({
      messages: {
        data: messages,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalMessages,
          pages: Math.ceil(totalMessages / limit)
        }
      },
      actions: {
        data: actions,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: totalActions,
          pages: Math.ceil(totalActions / limit)
        }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk moderation actions
router.post('/bulk', async (req, res) => {
  try {
    const { messageIds, action } = req.body;

    if (!Array.isArray(messageIds) || messageIds.length === 0) {
      return res.status(400).json({ error: 'Message IDs array is required' });
    }

    if (!action || !['delete', 'timeout', 'ban'].includes(action)) {
      return res.status(400).json({ 
        error: 'Valid action is required (delete, timeout, ban)' 
      });
    }

    const io = req.app.get('io');
    const results = [];

    for (const messageId of messageIds) {
      try {
        const result = await manualModeration(messageId, action, io);
        results.push({ messageId, success: true, result });
      } catch (error) {
        results.push({ messageId, success: false, error: error.message });
      }
    }

    res.json({
      success: true,
      results,
      summary: {
        total: messageIds.length,
        successful: results.filter(r => r.success).length,
        failed: results.filter(r => !r.success).length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
