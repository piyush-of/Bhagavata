const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { logMeditationSchema } = require('../schemas/meditationSchemas');
const Meditation = require('../models/Meditation');
const { asyncHandler } = require('../middleware/errorHandler');

// POST /api/meditations — log a session
router.post(
  '/',
  auth,
  validate(logMeditationSchema),
  asyncHandler(async (req, res) => {
    const { durationMinutes, notes } = req.body;
    const meditation = await new Meditation({ userId: req.user.id, durationMinutes, notes }).save();
    res.status(201).json(meditation);
  })
);

// GET /api/meditations — session history (newest first)
router.get(
  '/',
  auth,
  asyncHandler(async (req, res) => {
    const meditations = await Meditation.find({ userId: req.user.id }).sort({ dateCompleted: -1 });
    res.json(meditations);
  })
);

// GET /api/meditations/stats — total minutes, streak, sessions this week/month
router.get(
  '/stats',
  auth,
  asyncHandler(async (req, res) => {
    const sessions = await Meditation.find({ userId: req.user.id }).sort({ dateCompleted: -1 });

    const totalMinutes = sessions.reduce((sum, s) => sum + s.durationMinutes, 0);
    const totalSessions = sessions.length;

    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const minutesSince = (from) =>
      sessions.filter((s) => s.dateCompleted >= from).reduce((sum, s) => sum + s.durationMinutes, 0);

    // Current streak: consecutive calendar days (walking backward from today)
    // that have at least one logged session.
    const daysWithSessions = new Set(sessions.map((s) => s.dateCompleted.toISOString().slice(0, 10)));
    let streak = 0;
    const cursor = new Date();
    while (daysWithSessions.has(cursor.toISOString().slice(0, 10))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    res.json({
      totalMinutes,
      totalSessions,
      minutesThisWeek: minutesSince(startOfWeek),
      minutesThisMonth: minutesSince(startOfMonth),
      currentStreak: streak,
    });
  })
);

module.exports = router;
