const mongoose = require('mongoose');

const meditationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  durationMinutes: {
    type: Number,
    required: true,
    min: 1,
    max: 240,
  },
  dateCompleted: {
    type: Date,
    default: Date.now,
  },
  notes: {
    type: String,
    maxlength: 500,
  },
});

module.exports = mongoose.model('Meditation', meditationSchema);
