import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface KeyLog {
  id: number;
  key: string;
  modifiers: string[];
  timestamp: Date;
}

export function ShortcutsExample() {
  const [keyLogs, setKeyLogs] = useState<KeyLog[]>([]);
  const [counter, setCounter] = useState(0);
  const [message, setMessage] = useState<string | null>(null);

  // Show temporary message
  const showMessage = useCallback((msg: string) => {
    setMessage(msg);
    setTimeout(() => setMessage(null), 2000);
  }, []);

  useEffect(() => {
    let logId = 0;

    const handleKeyDown = (e: KeyboardEvent) => {
      // Collect modifiers
      const modifiers: string[] = [];
      if (e.metaKey) modifiers.push('⌘');
      if (e.ctrlKey) modifiers.push('Ctrl');
      if (e.altKey) modifiers.push('Alt');
      if (e.shiftKey) modifiers.push('Shift');

      // Log the key press
      const newLog: KeyLog = {
        id: logId++,
        key: e.key,
        modifiers,
        timestamp: new Date(),
      };

      setKeyLogs((prev) => [newLog, ...prev.slice(0, 9)]);

      // Handle specific shortcuts
      // Cmd/Ctrl + K
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        showMessage('Command palette opened! (simulated)');
      }

      // Cmd/Ctrl + S
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        showMessage('Saved! (simulated)');
      }

      // Arrow keys for counter
      if (e.key === 'ArrowUp') {
        setCounter((c) => c + 1);
      }
      if (e.key === 'ArrowDown') {
        setCounter((c) => c - 1);
      }

      // Escape to reset
      if (e.key === 'Escape') {
        setCounter(0);
        showMessage('Counter reset!');
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showMessage]);

  const shortcuts = [
    { keys: ['⌘/Ctrl', 'K'], description: 'Open command palette' },
    { keys: ['⌘/Ctrl', 'S'], description: 'Save (simulated)' },
    { keys: ['↑'], description: 'Increment counter' },
    { keys: ['↓'], description: 'Decrement counter' },
    { keys: ['Esc'], description: 'Reset counter' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Keyboard Shortcuts</CardTitle>
          <CardDescription>
            Global keyboard event handling. Try the shortcuts below!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Message Banner */}
          {message && (
            <div className="p-3 bg-primary text-primary-foreground rounded-md text-center font-medium animate-in fade-in slide-in-from-top-2">
              {message}
            </div>
          )}

          {/* Counter Demo */}
          <div className="text-center p-6 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground mb-2">
              Use ↑ ↓ arrows to change, Esc to reset
            </p>
            <span className="text-5xl font-bold tabular-nums">{counter}</span>
          </div>

          {/* Shortcut Reference */}
          <div>
            <h4 className="font-medium mb-3">Available Shortcuts</h4>
            <div className="grid gap-2">
              {shortcuts.map((shortcut, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-muted/50 rounded-md"
                >
                  <span className="text-muted-foreground">{shortcut.description}</span>
                  <div className="flex gap-1">
                    {shortcut.keys.map((key, i) => (
                      <span key={i}>
                        <kbd className="px-2 py-1 bg-background border rounded text-xs font-mono">
                          {key}
                        </kbd>
                        {i < shortcut.keys.length - 1 && (
                          <span className="mx-1 text-muted-foreground">+</span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Log */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-3">Key Log (last 10)</h4>
            <div className="h-48 overflow-y-auto bg-muted/50 rounded-md p-3 font-mono text-sm">
              {keyLogs.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Press any key to see it logged here
                </p>
              ) : (
                keyLogs.map((log) => (
                  <div key={log.id} className="flex items-center gap-2 py-1">
                    <span className="text-muted-foreground text-xs">
                      {log.timestamp.toLocaleTimeString()}
                    </span>
                    {log.modifiers.map((mod) => (
                      <kbd key={mod} className="px-1.5 py-0.5 bg-background border rounded text-xs">
                        {mod}
                      </kbd>
                    ))}
                    {log.modifiers.length > 0 && <span className="text-muted-foreground">+</span>}
                    <kbd className="px-1.5 py-0.5 bg-background border rounded text-xs">
                      {log.key === ' ' ? 'Space' : log.key}
                    </kbd>
                  </div>
                ))
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Global Keyboard Handler</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    // Check for Cmd/Ctrl + K
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault(); // Prevent browser default
      openCommandPalette();
    }

    // Check for Escape
    if (e.key === 'Escape') {
      closeModal();
    }
  };

  // Add listener
  window.addEventListener('keydown', handleKeyDown);

  // IMPORTANT: Remove listener on cleanup
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}, []);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
