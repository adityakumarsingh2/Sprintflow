import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(50, 'Name must be under 50 characters'),
    email: z.string().trim().email('Please enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be under 50 characters'),
  jobTitle: z.string().trim().max(60, 'Job title must be under 60 characters').optional(),
  bio: z.string().trim().max(200, 'Bio must be under 200 characters').optional(),
});

export const projectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Project name must be at least 2 characters')
    .max(100, 'Project name must be under 100 characters'),
  description: z
    .string()
    .trim()
    .max(1000, 'Description must be under 1000 characters')
    .optional(),
  deadline: z.string().optional(),
  status: z.enum(['Active', 'Completed', 'Archived']).default('Active'),
});

export const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Task title must be at least 2 characters')
    .max(150, 'Task title must be under 150 characters'),
  description: z
    .string()
    .trim()
    .max(2000, 'Description must be under 2000 characters')
    .optional(),
  project: z.string().min(1, 'Please select a project'),
  status: z.enum(['Todo', 'In Progress', 'Done']).default('Todo'),
  priority: z.enum(['Low', 'Medium', 'High']).default('Medium'),
  dueDate: z.string().optional(),
  assignedTo: z.string().optional(),
});

export const commentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Comment cannot be empty')
    .max(1000, 'Comment must be under 1000 characters'),
});
