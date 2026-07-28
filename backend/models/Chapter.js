const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  chapterNumber: {
    type: Number,
    required: true,
    unique: true,
  },
  title: {
    type: String,
    required: true,
  },
  summary: {
    type: String,
    required: true,
  },
  verseCount: {
    type: Number,
    default: 0,
  },
});

module.exports = mongoose.model('Chapter', chapterSchema);
