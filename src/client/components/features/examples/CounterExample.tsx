import { create } from 'zustand';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

// Local Zustand store for this example
interface CounterState {
  count: number;
  increment: () => void;
  decrement: () => void;
  reset: () => void;
  incrementBy: (amount: number) => void;
}

const useCounterStore = create<CounterState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
  incrementBy: (amount) => set((state) => ({ count: state.count + amount })),
}));

export function CounterExample() {
  const { count, increment, decrement, reset, incrementBy } = useCounterStore();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Zustand Counter</CardTitle>
          <CardDescription>
            Client-only state management. No server calls, instant updates.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Counter Display */}
          <div className="text-center">
            <span className="text-6xl font-bold tabular-nums">{count}</span>
          </div>

          {/* Basic Controls */}
          <div className="flex justify-center gap-2">
            <Button variant="outline" size="icon" onClick={decrement}>
              <Minus className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={reset}>
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={increment}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Quick Increment Buttons */}
          <div className="flex justify-center gap-2">
            <Button variant="secondary" onClick={() => incrementBy(-10)}>
              -10
            </Button>
            <Button variant="secondary" onClick={() => incrementBy(-5)}>
              -5
            </Button>
            <Button variant="secondary" onClick={() => incrementBy(5)}>
              +5
            </Button>
            <Button variant="secondary" onClick={() => incrementBy(10)}>
              +10
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Zustand Store</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`const useCounterStore = create<CounterState>((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  decrement: () => set((state) => ({ count: state.count - 1 })),
  reset: () => set({ count: 0 }),
}));

// In component:
const { count, increment } = useCounterStore();`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
