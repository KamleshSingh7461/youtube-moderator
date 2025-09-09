const mongoose = require('mongoose');

const actionLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  channel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Channel',
    required: true
  },
  user_channel_id: {
    type: String,
    required: true
  },
  user_display_name: {
    type: String,
    required: true
  },
  action: {
    type: String,
    enum: ['delete', 'timeout', 'ban'],
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  message_id: {
    type: String,
    required: false
  },
  message_text: {
    type: String,
    required: false
  },
  duration: {
    type: Number,
    required: false // For timeout duration in seconds
  }
}, {
  timestamps: true
});

// Index for efficient queries
actionLogSchema.index({ user: 1, channel: 1, createdAt: -1 });
actionLogSchema.index({ user_channel_id: 1, createdAt: -1 });
actionLogSchema.index({ action: 1, createdAt: -1 });
actionLogSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('ActionLog', actionLogSchema);
