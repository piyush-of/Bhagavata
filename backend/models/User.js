const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    trim: true,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  // Hash of the current valid refresh token (sha256), not the raw token.
  // Rotated on every /refresh call; cleared on logout.
  refreshTokenHash: {
    type: String,
    default: null,
    select: false,
  },
  savedShlokas: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shloka',
    },
  ],
  preferences: {
    defaultMeditationMinutes: { type: Number, default: 10 },
    theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);
