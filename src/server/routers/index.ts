import { router } from '../trpc';
import { exampleRouter } from './example';
import { aiRouter } from './ai';
import { themeRouter } from './theme';

export const appRouter = router({
  example: exampleRouter,
  ai: aiRouter,
  theme: themeRouter,
  // Add more routers here as you build features
  // e.g., user: userRouter,
  // e.g., project: projectRouter,
});

// Export type for client
export type AppRouter = typeof appRouter;
