const { z } = require('zod');

const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(150, 'Task title must be under 150 characters'),
  description: z.string().trim().max(2000).optional().default(''),
  project: z.string().trim().min(1, 'Project is required'),
  assignedTo: z.string().trim().nullable().optional(),
  status: z.enum(['Todo', 'In Progress', 'Done']).optional().default('Todo'),
  priority: z.enum(['Low', 'Medium', 'High']).optional().default('Medium'),
  dueDate: z.string().datetime().nullable().optional().or(z.literal('')).or(z.null()),
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(2).max(150).optional(),
  description: z.string().trim().max(2000).optional(),
  assignedTo: z.string().trim().nullable().optional(),
  status: z.enum(['Todo', 'In Progress', 'Done']).optional(),
  priority: z.enum(['Low', 'Medium', 'High']).optional(),
  dueDate: z.string().datetime().nullable().optional().or(z.literal('')).or(z.null()),
});

const updateTaskStatusSchema = z.object({
  status: z.enum(['Todo', 'In Progress', 'Done']),
});

module.exports = { createTaskSchema, updateTaskSchema, updateTaskStatusSchema };
