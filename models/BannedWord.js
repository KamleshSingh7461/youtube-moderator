const mongoose = require('mongoose');

const bannedWordSchema = new mongoose.Schema({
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
  word: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  severity: {
    type: String,
    enum: ['delete', 'timeout', 'ban'],
    default: 'delete'
  },
  case_sensitive: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Index for efficient word matching
bannedWordSchema.index({ user: 1, channel: 1, word: 1 });
bannedWordSchema.index({ word: 1 });
bannedWordSchema.index({ user: 1, word: 1 });

module.exports = mongoose.model('BannedWord', bannedWordSchema);
