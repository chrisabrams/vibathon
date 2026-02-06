import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Flag } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

export function TimerExample() {
  const [time, setTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const intervalRef = useRef<number | null>(null);

  // Format time as MM:SS.cc
  const formatTime = useCallback((ms: number) => {
    const centiseconds = Math.floor((ms % 1000) / 10);
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / (1000 * 60)) % 60);
    const hours = Math.floor(ms / (1000 * 60 * 60));

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds
        .toString()
        .padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`;
  }, []);

  // Start/stop timer
  useEffect(() => {
    if (isRunning) {
      const startTime = Date.now() - time;
      intervalRef.current = window.setInterval(() => {
        setTime(Date.now() - startTime);
      }, 10);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Cleanup on unmount
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTime(0);
    setLaps([]);
  };

  const handleLap = () => {
    if (isRunning) {
      setLaps((prev) => [...prev, time]);
    }
  };

  // Calculate lap differences
  const getLapTime = (index: number) => {
    if (index === 0) return laps[0];
    return laps[index] - laps[index - 1];
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Stopwatch Timer</CardTitle>
          <CardDescription>
            Demonstrates useEffect with intervals and proper cleanup on unmount.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Timer Display */}
          <div className="text-center">
            <span className="text-6xl font-mono font-bold tabular-nums">
              {formatTime(time)}
            </span>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-3">
            <Button
              size="lg"
              variant={isRunning ? 'destructive' : 'default'}
              onClick={handleStartStop}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Stop
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Start
                </>
              )}
            </Button>
            <Button size="lg" variant="outline" onClick={handleLap} disabled={!isRunning}>
              <Flag className="h-4 w-4 mr-2" />
              Lap
            </Button>
            <Button size="lg" variant="outline" onClick={handleReset}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>

          {/* Laps */}
          {laps.length > 0 && (
            <div className="border-t pt-4">
              <h4 className="font-medium mb-3">Laps</h4>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {laps.map((lapTime, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center p-2 bg-muted rounded-md"
                  >
                    <span className="text-muted-foreground">Lap {index + 1}</span>
                    <div className="text-right">
                      <span className="font-mono">{formatTime(lapTime)}</span>
                      {index > 0 && (
                        <span className="text-sm text-muted-foreground ml-2">
                          (+{formatTime(getLapTime(index))})
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: useEffect with Interval</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Store interval ID in ref (survives re-renders)
const intervalRef = useRef<number | null>(null);

useEffect(() => {
  if (isRunning) {
    const startTime = Date.now() - time;
    intervalRef.current = window.setInterval(() => {
      setTime(Date.now() - startTime);
    }, 10);
  } else if (intervalRef.current) {
    clearInterval(intervalRef.current);
    intervalRef.current = null;
  }

  // IMPORTANT: Cleanup on unmount
  return () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
  };
}, [isRunning]);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
