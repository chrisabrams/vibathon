import { createRootRoute, Link, Outlet, useLocation } from '@tanstack/react-router';
import { TanStackRouterDevtools } from '@tanstack/router-devtools';
import { Toaster } from '@/client/components/ui/toaster';
import { useEffect } from 'react';

export const Route = createRootRoute({
  component: RootLayout,
});

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function RootLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <ScrollToTop />

      {/* Navigation */}
      <nav className="border-b bg-card">
        <div className="container mx-auto px-4 py-3 flex items-center gap-6">
          <Link to="/" className="font-bold text-xl">
            Vibathon
          </Link>
          <div className="flex gap-4">
            <Link
              to="/"
              className="text-muted-foreground hover:text-foreground transition-colors [&.active]:text-foreground [&.active]:font-medium"
            >
              Home
            </Link>
            <Link
              to="/docs"
              className="text-muted-foreground hover:text-foreground transition-colors [&.active]:text-foreground [&.active]:font-medium"
            >
              Docs
            </Link>
            <Link
              to="/example"
              className="text-muted-foreground hover:text-foreground transition-colors [&.active]:text-foreground [&.active]:font-medium"
            >
              Examples
            </Link>
            <Link
              to="/customize"
              className="text-muted-foreground hover:text-foreground transition-colors [&.active]:text-foreground [&.active]:font-medium"
            >
              Customize
            </Link>
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Toast notifications */}
      <Toaster />

      {/* Dev tools (only in development) */}
      {import.meta.env.DEV && <TanStackRouterDevtools />}
    </div>
  );
}
