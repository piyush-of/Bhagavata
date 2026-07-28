const { z } = require('zod');

const logMeditationSchema = z.object({
  durationMinutes: z.number().int().min(1, 'Must be at least 1 minute').max(240),
  notes: z.string().trim().max(500).optional(),
});

module.exports = { logMeditationSchema };
