const express = require('express');
const Message = require('../models/Message');
const router = express.Router();

// Get messages with pagination
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 50, liveChatId } = req.query;
    const skip = (page - 1) * limit;

    const query = liveChatId ? { live_chat_id: liveChatId } : {};
    
    const messages = await Message.find(query)
      .sort({ published_at: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Message.countDocuments(query);

    res.json({
      messages,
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

// Get recent messages (last 100)
router.get('/recent', async (req, res) => {
  try {
    const messages = await Message.find()
      .sort({ published_at: -1 })
      .limit(100)
      .lean();

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get message by ID
router.get('/:id', async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ error: 'Message not found' });
    }
    res.json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get messages by user
router.get('/user/:channelId', async (req, res) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const messages = await Message.find({ 'author.channel_id': req.params.channelId })
      .sort({ published_at: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Message.countDocuments({ 'author.channel_id': req.params.channelId });

    res.json({
      messages,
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

// Search messages
router.get('/search/:query', async (req, res) => {
  try {
    const { query } = req.params;
    const { page = 1, limit = 50 } = req.query;
    const skip = (page - 1) * limit;

    const messages = await Message.find({
      $or: [
        { message_text: { $regex: query, $options: 'i' } },
        { 'author.display_name': { $regex: query, $options: 'i' } }
      ]
    })
      .sort({ published_at: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Message.countDocuments({
      $or: [
        { message_text: { $regex: query, $options: 'i' } },
        { 'author.display_name': { $regex: query, $options: 'i' } }
      ]
    });

    res.json({
      messages,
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

module.exports = router;
