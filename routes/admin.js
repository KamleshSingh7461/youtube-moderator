const express = require('express');
const User = require('../models/User');
const Channel = require('../models/Channel');
const Message = require('../models/Message');
const ActionLog = require('../models/ActionLog');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Admin middleware (check if user is admin)
const isAdmin = (req, res, next) => {
  if (req.user.email !== 'admin@youtubemoderator.com') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
};

// Get all users
router.get('/users', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, plan, status } = req.query;
    const skip = (page - 1) * limit;
    
    const query = {};
    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }
    if (plan) query['subscription.plan'] = plan;
    if (status) query['subscription.status'] = status;
    
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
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

// Get user details
router.get('/users/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user's channels
    const channels = await Channel.find({ user: user._id, isActive: true });
    
    // Get user's stats
    const [messageCount, actionCount] = await Promise.all([
      Message.countDocuments({ user: user._id }),
      ActionLog.countDocuments({ user: user._id })
    ]);
    
    res.json({
      user,
      channels,
      stats: {
        totalMessages: messageCount,
        totalActions: actionCount,
        channelCount: channels.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user subscription
router.put('/users/:id/subscription', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { plan, status, endDate } = req.body;
    
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    if (plan) user.subscription.plan = plan;
    if (status) user.subscription.status = status;
    if (endDate) user.subscription.endDate = new Date(endDate);
    
    await user.save();
    
    res.json({
      success: true,
      subscription: user.subscription
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Suspend/activate user
router.put('/users/:id/status', authenticateToken, isAdmin, async (req, res) => {
  try {
    const { isActive } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    ).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get system statistics
router.get('/stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalChannels,
      totalMessages,
      totalActions,
      usersByPlan
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      Channel.countDocuments({ isActive: true }),
      Message.countDocuments(),
      ActionLog.countDocuments(),
      User.aggregate([
        { $group: { _id: '$subscription.plan', count: { $sum: 1 } } }
      ])
    ]);
    
    // Get recent signups (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentSignups = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    
    res.json({
      overview: {
        totalUsers,
        activeUsers,
        totalChannels,
        totalMessages,
        totalActions,
        recentSignups
      },
      usersByPlan: usersByPlan.reduce((acc, item) => {
        acc[item._id] = item.count;
        return acc;
      }, {})
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get revenue analytics (placeholder)
router.get('/revenue', authenticateToken, isAdmin, async (req, res) => {
  try {
    // In production, this would come from Stripe
    const revenue = {
      monthly: 12500,
      yearly: 150000,
      growth: 15.5,
      churnRate: 3.2
    };
    
    res.json({ revenue });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get system health
router.get('/health', authenticateToken, isAdmin, async (req, res) => {
  try {
    const health = {
      database: 'connected',
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      timestamp: new Date().toISOString()
    };
    
    res.json({ health });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
