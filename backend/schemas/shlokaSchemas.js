const { z } = require('zod');

const numericString = z
  .string()
  .regex(/^\d+$/, 'Must be a number')
  .transform(Number);

const listShlokasQuerySchema = z.object({
  chapter: numericString.optional(),
  q: z.string().trim().min(1).max(200).optional(),
  page: numericString.optional().default('1'),
  limit: numericString.optional().default('20'),
});

module.exports = { listShlokasQuerySchema };
