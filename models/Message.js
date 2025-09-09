const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  _id: {
    type: String,
    required: true
  },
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
  live_chat_id: {
    type: String,
    required: true
  },
  author: {
    channel_id: {
      type: String,
      required: true
    },
    display_name: {
      type: String,
      required: true
    },
    is_moderator: {
      type: Boolean,
      default: false
    },
    is_owner: {
      type: Boolean,
      default: false
    },
    is_sponsor: {
      type: Boolean,
      default: false
    }
  },
  message_text: {
    type: String,
    required: true
  },
  published_at: {
    type: Date,
    required: true
  },
  action_taken: {
    type: String,
    enum: ['none', 'deleted', 'timeout', 'ban'],
    default: 'none'
  },
  raw: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
messageSchema.index({ user: 1, channel: 1, published_at: -1 });
messageSchema.index({ live_chat_id: 1, published_at: -1 });
messageSchema.index({ 'author.channel_id': 1 });
messageSchema.index({ user: 1, published_at: -1 });

module.exports = mongoose.model('Message', messageSchema);
