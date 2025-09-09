const express = require('express');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

// Get subscription details
router.get('/', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    res.json({
      subscription: user.subscription,
      features: user.getFeatures(),
      isActive: user.isSubscriptionActive()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get available plans
router.get('/plans', (req, res) => {
  const plans = {
    free: {
      name: 'Free',
      price: 0,
      interval: 'month',
      features: {
        maxChannels: 1,
        maxBannedWords: 50,
        maxMessagesPerDay: 1000,
        realTimeModeration: false,
        analytics: false,
        apiAccess: false,
        webhooks: false
      },
      description: 'Perfect for getting started'
    },
    basic: {
      name: 'Basic',
      price: 19,
      interval: 'month',
      features: {
        maxChannels: 3,
        maxBannedWords: 200,
        maxMessagesPerDay: 10000,
        realTimeModeration: true,
        analytics: true,
        apiAccess: false,
        webhooks: false
      },
      description: 'Great for small creators'
    },
    pro: {
      name: 'Pro',
      price: 49,
      interval: 'month',
      features: {
        maxChannels: 10,
        maxBannedWords: 1000,
        maxMessagesPerDay: 100000,
        realTimeModeration: true,
        analytics: true,
        apiAccess: true,
        webhooks: true
      },
      description: 'Perfect for growing channels'
    },
    enterprise: {
      name: 'Enterprise',
      price: 199,
      interval: 'month',
      features: {
        maxChannels: -1,
        maxBannedWords: -1,
        maxMessagesPerDay: -1,
        realTimeModeration: true,
        analytics: true,
        apiAccess: true,
        webhooks: true
      },
      description: 'For large organizations',
      custom: true
    }
  };
  
  res.json({ plans });
});

// Upgrade subscription (simplified - in production, integrate with Stripe)
router.post('/upgrade', authenticateToken, async (req, res) => {
  try {
    const { plan, paymentMethod } = req.body;
    
    const validPlans = ['free', 'basic', 'pro', 'enterprise'];
    if (!validPlans.includes(plan)) {
      return res.status(400).json({ error: 'Invalid plan' });
    }
    
    const user = await User.findById(req.user._id);
    
    // In production, you would:
    // 1. Create Stripe customer if not exists
    // 2. Create Stripe subscription
    // 3. Update user subscription with Stripe IDs
    
    // For demo purposes, we'll just update the plan
    user.subscription.plan = plan;
    user.subscription.status = 'active';
    user.subscription.startDate = new Date();
    
    // Set end date based on plan
    const endDate = new Date();
    if (plan === 'free') {
      endDate.setDate(endDate.getDate() + 14); // 14 days trial
    } else {
      endDate.setMonth(endDate.getMonth() + 1); // 1 month
    }
    user.subscription.endDate = endDate;
    
    await user.save();
    
    res.json({
      success: true,
      subscription: user.subscription,
      features: user.getFeatures()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cancel subscription
router.post('/cancel', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // In production, you would cancel the Stripe subscription
    user.subscription.status = 'cancelled';
    user.subscription.endDate = new Date(); // Immediate cancellation for demo
    
    await user.save();
    
    res.json({
      success: true,
      message: 'Subscription cancelled successfully',
      subscription: user.subscription
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get billing history (placeholder)
router.get('/billing', authenticateToken, async (req, res) => {
  try {
    // In production, fetch from Stripe
    const billingHistory = [
      {
        id: 'inv_123',
        date: new Date(),
        amount: 19,
        status: 'paid',
        plan: 'basic'
      }
    ];
    
    res.json({ billingHistory });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check usage limits
router.get('/usage', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const features = user.getFeatures();
    
    const Channel = require('../models/Channel');
    const BannedWord = require('../models/BannedWord');
    const Message = require('../models/Message');
    
    const [channelCount, bannedWordCount] = await Promise.all([
      Channel.countDocuments({ user: user._id, isActive: true }),
      BannedWord.countDocuments({ user: user._id })
    ]);
    
    // Get today's message count
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const messageCount = await Message.countDocuments({
      user: user._id,
      published_at: { $gte: today }
    });
    
    res.json({
      usage: {
        channels: {
          current: channelCount,
          limit: features.maxChannels,
          percentage: features.maxChannels === -1 ? 0 : (channelCount / features.maxChannels) * 100
        },
        bannedWords: {
          current: bannedWordCount,
          limit: features.maxBannedWords,
          percentage: features.maxBannedWords === -1 ? 0 : (bannedWordCount / features.maxBannedWords) * 100
        },
        messages: {
          current: messageCount,
          limit: features.maxMessagesPerDay,
          percentage: features.maxMessagesPerDay === -1 ? 0 : (messageCount / features.maxMessagesPerDay) * 100
        }
      },
      features
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
