const express = require('express');
const router = express.Router();
const Shloka = require('../models/Shloka');
const Chapter = require('../models/Chapter');

// Get Daily Shloka
router.get('/daily', async (req, res) => {
  try {
    // For a real app, this would change daily. Here we just pick a random one.
    const count = await Shloka.countDocuments();
    if (count === 0) {
      return res.status(404).json({ error: 'No Shlokas found in database' });
    }
    const random = Math.floor(Math.random() * count);
    const shloka = await Shloka.findOne().skip(random);
    res.json(shloka);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching daily shloka' });
  }
});

// Get all Chapter Summaries
router.get('/chapters', async (req, res) => {
  try {
    const chapters = await Chapter.find().sort({ chapterNumber: 1 });
    res.json(chapters);
  } catch (err) {
    res.status(500).json({ error: 'Server error fetching chapters' });
  }
});

module.exports = router;
