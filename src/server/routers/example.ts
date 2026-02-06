import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import {
  createExampleItemSchema,
  updateExampleItemSchema,
  type ExampleItem,
} from '@/shared/schemas/example';

// In-memory store for demo (replace with real database in production)
const items: ExampleItem[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440000',
    title: 'Welcome to Vibathon!',
    description: 'This is an example item to get you started.',
    completed: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const exampleRouter = router({
  // List all items
  list: publicProcedure.query(() => {
    return items;
  }),

  // Get single item by ID
  byId: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .query(({ input }) => {
      const item = items.find((i) => i.id === input.id);
      if (!item) {
        throw new Error('Item not found');
      }
      return item;
    }),

  // Create new item
  create: publicProcedure
    .input(createExampleItemSchema)
    .mutation(({ input }) => {
      const now = new Date();
      const item: ExampleItem = {
        id: crypto.randomUUID(),
        ...input,
        completed: input.completed ?? false,
        createdAt: now,
        updatedAt: now,
      };
      items.push(item);
      return item;
    }),

  // Update existing item
  update: publicProcedure
    .input(
      z.object({
        id: z.string().uuid(),
        data: updateExampleItemSchema,
      })
    )
    .mutation(({ input }) => {
      const index = items.findIndex((i) => i.id === input.id);
      if (index === -1) {
        throw new Error('Item not found');
      }
      items[index] = {
        ...items[index],
        ...input.data,
        updatedAt: new Date(),
      };
      return items[index];
    }),

  // Delete item
  delete: publicProcedure
    .input(z.object({ id: z.string().uuid() }))
    .mutation(({ input }) => {
      const index = items.findIndex((i) => i.id === input.id);
      if (index === -1) {
        throw new Error('Item not found');
      }
      const [deleted] = items.splice(index, 1);
      return deleted;
    }),
});
