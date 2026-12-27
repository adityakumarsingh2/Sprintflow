const { z } = require('zod');

const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(100, 'Project name must be under 100 characters'),
  description: z.string().trim().max(1000).optional().default(''),
  deadline: z.string().datetime().nullable().optional().or(z.literal('')).or(z.null()),
  status: z.enum(['Active', 'Completed', 'Archived']).optional().default('Active'),
});

const updateProjectSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  description: z.string().trim().max(1000).optional(),
  deadline: z.string().datetime().nullable().optional().or(z.literal('')).or(z.null()),
  status: z.enum(['Active', 'Completed', 'Archived']).optional(),
});

const addMemberSchema = z
  .object({
    userId: z.string().trim().optional(),
    email: z.string().trim().email().optional(),
  })
  .refine((data) => data.userId || data.email, {
    message: 'Either userId or email is required',
  });

module.exports = { createProjectSchema, updateProjectSchema, addMemberSchema };
