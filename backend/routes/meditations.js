const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Meditation = require('../models/Meditation');

// @route   POST api/meditations
// @desc    Log a meditation session
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { durationMinutes, notes } = req.body;

    const newMeditation = new Meditation({
      userId: req.user.id,
      durationMinutes,
      notes
    });

    const meditation = await newMeditation.save();
    res.json(meditation);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/meditations
// @desc    Get user's meditation history
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const meditations = await Meditation.find({ userId: req.user.id }).sort({ dateCompleted: -1 });
    res.json(meditations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
