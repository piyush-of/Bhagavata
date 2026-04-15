const mongoose = require('mongoose');

const meditationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  durationMinutes: {
    type: Number,
    required: true
  },
  dateCompleted: {
    type: Date,
    default: Date.now
  },
  notes: String
});

module.exports = mongoose.model('Meditation', meditationSchema);
