const mongoose = require('mongoose');

const channelSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  youtubeChannelId: {
    type: String,
    required: true
  },
  youtubeChannelName: {
    type: String,
    required: true
  },
  youtubeChannelUrl: {
    type: String,
    required: true
  },
  thumbnail: {
    type: String
  },
  isActive: {
    type: Boolean,
    default: true
  },
  settings: {
    autoModeration: {
      type: Boolean,
      default: true
    },
    moderationLevel: {
      type: String,
      enum: ['strict', 'moderate', 'lenient'],
      default: 'moderate'
    },
    customRules: [{
      name: String,
      pattern: String,
      action: {
        type: String,
        enum: ['delete', 'timeout', 'ban', 'warn']
      },
      enabled: {
        type: Boolean,
        default: true
      }
    }],
    whitelist: [{
      type: String // YouTube channel IDs that are whitelisted
    }],
    blacklist: [{
      type: String // YouTube channel IDs that are blacklisted
    }]
  },
  stats: {
    totalMessages: {
      type: Number,
      default: 0
    },
    moderatedMessages: {
      type: Number,
      default: 0
    },
    lastActivity: Date,
    averageMessagesPerHour: {
      type: Number,
      default: 0
    }
  },
  tokens: {
    accessToken: String,
    refreshToken: String,
    expiryDate: Number,
    scope: String
  }
}, {
  timestamps: true
});

// Indexes
channelSchema.index({ user: 1 });
channelSchema.index({ youtubeChannelId: 1 });
channelSchema.index({ isActive: 1 });
channelSchema.index({ user: 1, isActive: 1 });

// Ensure one channel per user per YouTube channel
channelSchema.index({ user: 1, youtubeChannelId: 1 }, { unique: true });

module.exports = mongoose.model('Channel', channelSchema);
