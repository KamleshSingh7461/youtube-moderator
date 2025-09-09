const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  company: {
    type: String,
    trim: true
  },
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'pro', 'enterprise'],
      default: 'free'
    },
    status: {
      type: String,
      enum: ['active', 'cancelled', 'expired', 'trial'],
      default: 'trial'
    },
    startDate: {
      type: Date,
      default: Date.now
    },
    endDate: {
      type: Date,
      default: () => new Date(Date.now() + 14 * 24 * 60 * 60 * 1000) // 14 days trial
    },
    stripeCustomerId: String,
    stripeSubscriptionId: String
  },
  settings: {
    timezone: {
      type: String,
      default: 'UTC'
    },
    notifications: {
      email: {
        type: Boolean,
        default: true
      },
      slack: {
        type: Boolean,
        default: false
      },
      webhook: {
        type: Boolean,
        default: false
      }
    },
    moderation: {
      autoDelete: {
        type: Boolean,
        default: true
      },
      autoTimeout: {
        type: Boolean,
        default: true
      },
      timeoutDuration: {
        type: Number,
        default: 300 // 5 minutes
      },
      caseSensitive: {
        type: Boolean,
        default: false
      }
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: Date,
  loginCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Check if subscription is active
userSchema.methods.isSubscriptionActive = function() {
  if (this.subscription.status === 'active') {
    return this.subscription.endDate > new Date();
  }
  return this.subscription.status === 'trial' && this.subscription.endDate > new Date();
};

// Get subscription features
userSchema.methods.getFeatures = function() {
  const features = {
    free: {
      maxChannels: 1,
      maxBannedWords: 50,
      maxMessagesPerDay: 1000,
      realTimeModeration: false,
      analytics: false,
      apiAccess: false,
      webhooks: false
    },
    basic: {
      maxChannels: 3,
      maxBannedWords: 200,
      maxMessagesPerDay: 10000,
      realTimeModeration: true,
      analytics: true,
      apiAccess: false,
      webhooks: false
    },
    pro: {
      maxChannels: 10,
      maxBannedWords: 1000,
      maxMessagesPerDay: 100000,
      realTimeModeration: true,
      analytics: true,
      apiAccess: true,
      webhooks: true
    },
    enterprise: {
      maxChannels: -1, // unlimited
      maxBannedWords: -1, // unlimited
      maxMessagesPerDay: -1, // unlimited
      realTimeModeration: true,
      analytics: true,
      apiAccess: true,
      webhooks: true
    }
  };
  
  return features[this.subscription.plan] || features.free;
};

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ 'subscription.plan': 1 });
userSchema.index({ 'subscription.status': 1 });
userSchema.index({ isActive: 1 });

module.exports = mongoose.model('User', userSchema);
