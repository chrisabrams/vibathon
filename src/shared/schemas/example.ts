import { z } from 'zod';

// Example schema demonstrating patterns for the stack
export const exampleItemSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1, 'Title is required').max(100),
  description: z.string().max(500).optional(),
  completed: z.boolean().default(false),
  createdAt: z.date(),
  updatedAt: z.date(),
});

// Schema for creating (omit auto-generated fields)
export const createExampleItemSchema = exampleItemSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Schema for updating (all fields optional)
export const updateExampleItemSchema = createExampleItemSchema.partial();

// Infer TypeScript types from schemas
export type ExampleItem = z.infer<typeof exampleItemSchema>;
export type CreateExampleItem = z.infer<typeof createExampleItemSchema>;
export type UpdateExampleItem = z.infer<typeof updateExampleItemSchema>;
