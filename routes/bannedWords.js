const express = require('express');
const BannedWord = require('../models/BannedWord');
const router = express.Router();

// Get all banned words
router.get('/', async (req, res) => {
  try {
    const words = await BannedWord.find().sort({ word: 1 });
    res.json({ words });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add banned word
router.post('/', async (req, res) => {
  try {
    const { word, severity = 'delete', case_sensitive = false } = req.body;
    
    if (!word || word.trim() === '') {
      return res.status(400).json({ error: 'Word is required' });
    }

    // Check if word already exists
    const existingWord = await BannedWord.findOne({ 
      word: word.toLowerCase().trim() 
    });
    
    if (existingWord) {
      return res.status(400).json({ error: 'Word already exists' });
    }

    const bannedWord = await BannedWord.create({
      word: word.trim(),
      severity,
      case_sensitive
    });

    res.status(201).json({ word: bannedWord });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Word already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Update banned word
router.put('/:id', async (req, res) => {
  try {
    const { word, severity, case_sensitive } = req.body;
    
    const bannedWord = await BannedWord.findByIdAndUpdate(
      req.params.id,
      { word, severity, case_sensitive },
      { new: true, runValidators: true }
    );

    if (!bannedWord) {
      return res.status(404).json({ error: 'Banned word not found' });
    }

    res.json({ word: bannedWord });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete banned word
router.delete('/:id', async (req, res) => {
  try {
    const bannedWord = await BannedWord.findByIdAndDelete(req.params.id);
    
    if (!bannedWord) {
      return res.status(404).json({ error: 'Banned word not found' });
    }

    res.json({ success: true, message: 'Banned word deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Bulk add words
router.post('/bulk', async (req, res) => {
  try {
    const { words } = req.body;
    
    if (!Array.isArray(words) || words.length === 0) {
      return res.status(400).json({ error: 'Words array is required' });
    }

    const wordsToAdd = words.map(word => ({
      word: word.trim().toLowerCase(),
      severity: 'delete',
      case_sensitive: false
    }));

    // Filter out duplicates
    const uniqueWords = wordsToAdd.filter((word, index, self) => 
      index === self.findIndex(w => w.word === word.word)
    );

    const result = await BannedWord.insertMany(uniqueWords, { 
      ordered: false,
      ignoreDuplicates: true 
    });

    res.status(201).json({ 
      added: result.length,
      total: words.length,
      words: result
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Clear all banned words
router.delete('/', async (req, res) => {
  try {
    const result = await BannedWord.deleteMany({});
    res.json({ 
      success: true, 
      message: `Deleted ${result.deletedCount} banned words` 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
