import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RouterProvider, createRouter } from '@tanstack/react-router';
import { httpBatchLink } from '@trpc/client';
import { trpc } from './lib/trpc';
import { routeTree } from './routeTree.gen';
import './index.css';
import './theme.css';

// Apply saved theme from localStorage immediately (before React renders)
const savedTheme = localStorage.getItem('vibathon-theme');
if (savedTheme) {
  try {
    const parsed = JSON.parse(savedTheme);
    const root = document.documentElement;

    // Apply CSS variables
    Object.entries(parsed.cssVars || {}).forEach(([key, value]) => {
      root.style.setProperty(key, value as string);
    });

    // Load and apply Google Font if set
    if (parsed.theme?.fontName && parsed.theme.fontName !== 'System Default') {
      const fontName = parsed.theme.fontName;
      const fontFamily = parsed.theme.fontFamily;

      // Load the font from Google Fonts
      const link = document.createElement('link');
      link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, '+')}:wght@400;500;600;700&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);

      // Apply font to body
      document.body.style.fontFamily = `${fontFamily}, system-ui, sans-serif`;
    }
  } catch (e) {
    // Invalid theme data, ignore
  }
}

// Create query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 1000, // 5 seconds
      retry: 1,
    },
  },
});

// Create tRPC client
const trpcClient = trpc.createClient({
  links: [
    httpBatchLink({
      url: '/api/trpc',
    }),
  ],
});

// Create router instance
const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
});

// Register router for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <trpc.Provider client={trpcClient} queryClient={queryClient}>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </trpc.Provider>
  </React.StrictMode>
);
