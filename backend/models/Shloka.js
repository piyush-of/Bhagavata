const mongoose = require('mongoose');

// "Shloka" (verse) — expanded per the roadmap to hold the full dataset shape:
// Sanskrit, transliteration, translation, and optional commentary/tags/audio.
const shlokaSchema = new mongoose.Schema({
  chapter: {
    type: Number,
    required: true,
    index: true,
  },
  verseNumber: {
    type: Number,
    required: true,
  },
  title: String,
  sanskrit: {
    type: String,
    required: true,
  },
  transliteration: String,
  translation: {
    type: String,
    required: true,
  },
  hindi: String,
  meaning: String,
  commentary: String,
  audioUrl: String,
  tags: [String],
});

shlokaSchema.index({ chapter: 1, verseNumber: 1 }, { unique: true });
// Text index powers /api/shlokas?q= search across translation/transliteration/tags.
shlokaSchema.index({ translation: 'text', transliteration: 'text', tags: 'text' });

module.exports = mongoose.model('Shloka', shlokaSchema);
