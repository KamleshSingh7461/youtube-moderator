const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid or inactive user' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Check subscription status
const checkSubscription = (requiredPlan = 'free') => {
  return (req, res, next) => {
    const planHierarchy = {
      'free': 0,
      'basic': 1,
      'pro': 2,
      'enterprise': 3
    };

    const userPlanLevel = planHierarchy[req.user.subscription.plan] || 0;
    const requiredPlanLevel = planHierarchy[requiredPlan] || 0;

    if (userPlanLevel < requiredPlanLevel) {
      return res.status(403).json({ 
        error: 'Subscription upgrade required',
        requiredPlan,
        currentPlan: req.user.subscription.plan
      });
    }

    if (!req.user.isSubscriptionActive()) {
      return res.status(403).json({ 
        error: 'Subscription expired',
        subscriptionStatus: req.user.subscription.status
      });
    }

    next();
  };
};

// Check feature access
const checkFeature = (feature) => {
  return (req, res, next) => {
    const features = req.user.getFeatures();
    
    if (!features[feature]) {
      return res.status(403).json({ 
        error: 'Feature not available in your plan',
        feature,
        currentPlan: req.user.subscription.plan
      });
    }

    next();
  };
};

// Rate limiting based on subscription
const rateLimitByPlan = (req, res, next) => {
  const features = req.user.getFeatures();
  const maxMessages = features.maxMessagesPerDay;
  
  if (maxMessages === -1) {
    return next(); // Unlimited
  }

  // This would be implemented with Redis or similar
  // For now, we'll just pass through
  next();
};

// Optional authentication (for public endpoints)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      const user = await User.findById(decoded.userId).select('-password');
      
      if (user && user.isActive) {
        req.user = user;
      }
    }
    
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};

module.exports = {
  authenticateToken,
  checkSubscription,
  checkFeature,
  rateLimitByPlan,
  optionalAuth
};
