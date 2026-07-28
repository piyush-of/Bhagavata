const { z } = require('zod');

const signupSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().trim().min(1).max(80).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  preferences: z
    .object({
      defaultMeditationMinutes: z.number().int().min(1).max(120).optional(),
      theme: z.enum(['light', 'dark']).optional(),
    })
    .optional(),
});

module.exports = { signupSchema, loginSchema, updateProfileSchema };
