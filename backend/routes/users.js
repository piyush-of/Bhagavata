const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const { asyncHandler } = require('../middleware/errorHandler');

// GET /api/users/me/bookmarks — the logged-in user's saved verses, populated
router.get(
  '/me/bookmarks',
  auth,
  asyncHandler(async (req, res) => {
    const user = await User.findById(req.user.id).populate('savedShlokas');
    res.json(user.savedShlokas);
  })
);

module.exports = router;
