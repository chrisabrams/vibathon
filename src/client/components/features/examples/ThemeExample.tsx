import { useEffect } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import { useUIStore, useTheme } from '@/client/stores';

export function ThemeExample() {
  const theme = useTheme();
  const setTheme = useUIStore((state) => state.setTheme);

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      root.classList.toggle('dark', systemTheme === 'dark');
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }, [theme]);

  // Listen for system theme changes
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  const themes = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'system' as const, label: 'System', icon: Monitor },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Theme Toggle</CardTitle>
          <CardDescription>
            Dark mode with Zustand persistence. Theme preference is saved to localStorage.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Theme Selector */}
          <div className="flex gap-2">
            {themes.map(({ value, label, icon: Icon }) => (
              <Button
                key={value}
                variant={theme === value ? 'default' : 'outline'}
                onClick={() => setTheme(value)}
                className="flex-1"
              >
                <Icon className="h-4 w-4 mr-2" />
                {label}
              </Button>
            ))}
          </div>

          {/* Preview Cards */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="p-4 rounded-lg bg-background border">
              <h4 className="font-medium mb-2">Background Colors</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-background border" />
                  <span className="text-sm">Background</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-card border" />
                  <span className="text-sm">Card</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-muted" />
                  <span className="text-sm">Muted</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-background border">
              <h4 className="font-medium mb-2">Text Colors</h4>
              <div className="space-y-2">
                <p className="text-foreground text-sm">Foreground text</p>
                <p className="text-muted-foreground text-sm">Muted foreground</p>
                <p className="text-primary text-sm">Primary color</p>
                <p className="text-destructive text-sm">Destructive color</p>
              </div>
            </div>
          </div>

          {/* Current State */}
          <div className="bg-muted rounded-md p-4">
            <p className="text-sm">
              <span className="text-muted-foreground">Current theme:</span>{' '}
              <code className="bg-background px-1 rounded">{theme}</code>
            </p>
            <p className="text-sm mt-1">
              <span className="text-muted-foreground">Stored in:</span>{' '}
              <code className="bg-background px-1 rounded">localStorage['ui-storage']</code>
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Zustand with Persist</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// stores/ui.ts
export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'ui-storage' } // localStorage key
  )
);

// In component:
const theme = useUIStore((state) => state.theme);
const setTheme = useUIStore((state) => state.setTheme);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
