const mongoose = require('mongoose');

const shlokaSchema = new mongoose.Schema({
  title: String,
  verse: String,
  translation: String,
  meaning: String,
  chapter: Number,
  verseNumber: Number,
});

module.exports = mongoose.model('Shloka', shlokaSchema);
