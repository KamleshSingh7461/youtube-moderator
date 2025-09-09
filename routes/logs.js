const express = require('express');
const ActionLog = require('../models/ActionLog');
const router = express.Router();

// Get action logs with pagination
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50, action, user } = req.query;
    const skip = (page - 1) * limit;

    const query = {};
    if (action) query.action = action;
    if (user) query.user_channel_id = user;

    const logs = await ActionLog.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await ActionLog.countDocuments(query);

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent logs (last 100)
router.get('/recent', async (req, res) => {
  try {
    const logs = await ActionLog.find()
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    res.json({ logs });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get logs by action type
router.get('/action/:action', async (req, res) => {
  try {
    const { action } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const logs = await ActionLog.find({ action })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await ActionLog.countDocuments({ action });

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get logs by user
router.get('/user/:channelId', async (req, res) => {
  try {
    const { channelId } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const logs = await ActionLog.find({ user_channel_id: channelId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await ActionLog.countDocuments({ user_channel_id: channelId });

    res.json({
      logs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get log statistics
router.get('/stats', async (req, res) => {
  try {
    const stats = await ActionLog.aggregate([
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      }
    ]);

    const total = await ActionLog.countDocuments();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayCount = await ActionLog.countDocuments({
      createdAt: { $gte: today }
    });

    res.json({
      total,
      today: todayCount,
      byAction: stats.reduce((acc, stat) => {
        acc[stat._id] = stat.count;
        return acc;
      }, {})
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Export logs as CSV
router.get('/export/csv', async (req, res) => {
  try {
    const logs = await ActionLog.find()
      .sort({ createdAt: -1 })
      .lean();

    const csvHeader = 'Timestamp,User,Action,Reason,Message ID,Message Text,Duration\n';
    const csvData = logs.map(log => 
      `${log.createdAt.toISOString()},${log.user_display_name},${log.action},${log.reason},${log.message_id || ''},${log.message_text || ''},${log.duration || ''}`
    ).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=moderation_logs.csv');
    res.send(csvHeader + csvData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
