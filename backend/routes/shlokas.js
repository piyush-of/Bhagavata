const express = require('express');
const router = express.Router();
const Shloka = require('../models/Shloka');
const Chapter = require('../models/Chapter');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { listShlokasQuerySchema } = require('../schemas/shlokaSchemas');
const { ApiError, asyncHandler } = require('../middleware/errorHandler');

// Deterministic "day number" — same verse for everyone on a given calendar
// day, and repeatable/testable (no Math.random()).
function dayNumber(date = new Date()) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const diff = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start;
  return Math.floor(diff / 86400000);
}

/**
 * @swagger
 * /shlokas/daily:
 *   get:
 *     summary: Get today's verse (deterministic — same for everyone, changes at UTC midnight)
 *     tags: [Shlokas]
 *     responses:
 *       200: { description: Today's verse }
 *       404: { description: Database not seeded yet }
 */
// GET /api/shlokas/daily — deterministic verse of the day
router.get(
  '/daily',
  asyncHandler(async (req, res) => {
    const count = await Shloka.countDocuments();
    if (count === 0) {
      throw new ApiError(404, 'NO_SHLOKAS', 'No verses found — has the database been seeded?');
    }
    const index = dayNumber() % count;
    const shloka = await Shloka.find().sort({ chapter: 1, verseNumber: 1 }).skip(index).limit(1);
    res.json(shloka[0]);
  })
);

/**
 * @swagger
 * /shlokas:
 *   get:
 *     summary: List verses with pagination, optional chapter filter, and text search
 *     tags: [Shlokas]
 *     parameters:
 *       - in: query
 *         name: chapter
 *         schema: { type: integer }
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated list of verses }
 */
// GET /api/shlokas — paginated list with optional chapter filter + text search
router.get(
  '/',
  validate(listShlokasQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const { chapter, q, page, limit } = req.query;
    const filter = {};
    if (chapter) filter.chapter = chapter;
    if (q) filter.$text = { $search: q };

    const safeLimit = Math.min(limit, 100);
    const skip = (Math.max(page, 1) - 1) * safeLimit;

    const [items, total] = await Promise.all([
      Shloka.find(filter).sort({ chapter: 1, verseNumber: 1 }).skip(skip).limit(safeLimit),
      Shloka.countDocuments(filter),
    ]);

    res.json({
      items,
      page: Math.max(page, 1),
      limit: safeLimit,
      total,
      totalPages: Math.ceil(total / safeLimit) || 1,
    });
  })
);

// GET /api/shlokas/chapters — all chapter summaries
router.get(
  '/chapters',
  asyncHandler(async (req, res) => {
    const chapters = await Chapter.find().sort({ chapterNumber: 1 });
    res.json(chapters);
  })
);

// GET /api/shlokas/chapters/:num — one chapter + its verses (paginated)
router.get(
  '/chapters/:num',
  asyncHandler(async (req, res) => {
    const chapterNumber = parseInt(req.params.num, 10);
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit, 10) || 20, 100);

    const chapter = await Chapter.findOne({ chapterNumber });
    if (!chapter) throw new ApiError(404, 'CHAPTER_NOT_FOUND', `Chapter ${chapterNumber} not found`);

    const [verses, total] = await Promise.all([
      Shloka.find({ chapter: chapterNumber })
        .sort({ verseNumber: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Shloka.countDocuments({ chapter: chapterNumber }),
    ]);

    res.json({ chapter, verses, page, limit, total, totalPages: Math.ceil(total / limit) || 1 });
  })
);

// GET /api/shlokas/:id — single verse detail
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const shloka = await Shloka.findById(req.params.id);
    if (!shloka) throw new ApiError(404, 'SHLOKA_NOT_FOUND', 'Verse not found');
    res.json(shloka);
  })
);

// POST /api/shlokas/:id/bookmark — toggle a bookmark for the logged-in user
router.post(
  '/:id/bookmark',
  auth,
  asyncHandler(async (req, res) => {
    const shloka = await Shloka.findById(req.params.id);
    if (!shloka) throw new ApiError(404, 'SHLOKA_NOT_FOUND', 'Verse not found');

    const user = await User.findById(req.user.id);
    const already = user.savedShlokas.some((id) => id.equals(shloka._id));

    if (already) {
      user.savedShlokas = user.savedShlokas.filter((id) => !id.equals(shloka._id));
    } else {
      user.savedShlokas.push(shloka._id);
    }
    await user.save();
    res.json({ bookmarked: !already, savedShlokas: user.savedShlokas });
  })
);

module.exports = router;
