const mongoose = require('mongoose');

const tokenSchema = new mongoose.Schema({
  access_token: {
    type: String,
    required: true
  },
  refresh_token: {
    type: String,
    required: true
  },
  expiry_date: {
    type: Number,
    required: true
  },
  scope: {
    type: String,
    default: 'https://www.googleapis.com/auth/youtube.force-ssl'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Token', tokenSchema);
