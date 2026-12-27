const { z } = require('zod');

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be under 50 characters')
    .optional(),
  jobTitle: z.string().trim().max(60).optional(),
  bio: z.string().trim().max(200).optional(),
  avatar: z.string().trim().optional(),
});

module.exports = { updateProfileSchema };
