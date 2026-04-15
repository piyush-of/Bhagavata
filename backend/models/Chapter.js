const mongoose = require('mongoose');

const chapterSchema = new mongoose.Schema({
  chapterNumber: {
    type: Number,
    required: true,
    unique: true
  },
  title: {
    type: String,
    required: true
  },
  summary: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Chapter', chapterSchema);
