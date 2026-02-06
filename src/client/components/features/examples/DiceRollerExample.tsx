import { useState } from 'react';
import { Dices, RotateCcw, Plus, Minus, History } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface DiceRoll {
  id: string;
  dice: string;
  results: number[];
  total: number;
  timestamp: Date;
}

const DICE_TYPES = [
  { sides: 4, label: 'd4', color: 'bg-green-500' },
  { sides: 6, label: 'd6', color: 'bg-blue-500' },
  { sides: 8, label: 'd8', color: 'bg-purple-500' },
  { sides: 10, label: 'd10', color: 'bg-orange-500' },
  { sides: 12, label: 'd12', color: 'bg-pink-500' },
  { sides: 20, label: 'd20', color: 'bg-red-500' },
  { sides: 100, label: 'd100', color: 'bg-yellow-500' },
];

export function DiceRollerExample() {
  const [selectedDice, setSelectedDice] = useState(DICE_TYPES[1]); // d6 default
  const [quantity, setQuantity] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [currentRoll, setCurrentRoll] = useState<DiceRoll | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [history, setHistory] = useState<DiceRoll[]>([]);

  const rollDice = () => {
    setIsRolling(true);

    // Animate for a short period
    const animationDuration = 500;
    const animationInterval = 50;
    let elapsed = 0;

    const interval = setInterval(() => {
      elapsed += animationInterval;

      // Show random numbers during animation
      const tempResults = Array.from({ length: quantity }, () =>
        Math.floor(Math.random() * selectedDice.sides) + 1
      );
      const tempTotal = tempResults.reduce((a, b) => a + b, 0) + modifier;

      setCurrentRoll({
        id: 'temp',
        dice: `${quantity}${selectedDice.label}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : modifier) : ''}`,
        results: tempResults,
        total: tempTotal,
        timestamp: new Date(),
      });

      if (elapsed >= animationDuration) {
        clearInterval(interval);

        // Final roll
        const finalResults = Array.from({ length: quantity }, () =>
          Math.floor(Math.random() * selectedDice.sides) + 1
        );
        const finalTotal = finalResults.reduce((a, b) => a + b, 0) + modifier;

        const roll: DiceRoll = {
          id: crypto.randomUUID(),
          dice: `${quantity}${selectedDice.label}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : modifier) : ''}`,
          results: finalResults,
          total: finalTotal,
          timestamp: new Date(),
        };

        setCurrentRoll(roll);
        setHistory((prev) => [roll, ...prev.slice(0, 9)]);
        setIsRolling(false);
      }
    }, animationInterval);
  };

  const clearHistory = () => {
    setHistory([]);
    setCurrentRoll(null);
  };

  const isNatural20 = selectedDice.sides === 20 && currentRoll?.results.includes(20);
  const isNatural1 = selectedDice.sides === 20 && currentRoll?.results.includes(1);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Dice Roller</CardTitle>
          <CardDescription>
            Roll dice for tabletop and RPG games with animations and history
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Dice Type Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Dice Type</label>
            <div className="flex flex-wrap gap-2">
              {DICE_TYPES.map((dice) => (
                <button
                  key={dice.sides}
                  onClick={() => setSelectedDice(dice)}
                  className={`px-4 py-2 rounded-md font-mono font-bold transition-all ${
                    selectedDice.sides === dice.sides
                      ? `${dice.color} text-white scale-105`
                      : 'bg-muted hover:bg-muted/80'
                  }`}
                >
                  {dice.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity and Modifier */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Quantity</label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-mono text-lg">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Modifier</label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setModifier(modifier - 1)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center font-mono text-lg">
                  {modifier >= 0 ? `+${modifier}` : modifier}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setModifier(modifier + 1)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Roll Display */}
          <div className="text-center py-2">
            <p className="text-lg font-mono text-muted-foreground">
              Rolling: {quantity}{selectedDice.label}
              {modifier !== 0 && (modifier > 0 ? `+${modifier}` : modifier)}
            </p>
          </div>

          {/* Roll Button */}
          <Button
            onClick={rollDice}
            disabled={isRolling}
            className={`w-full h-16 text-xl ${selectedDice.color} hover:opacity-90`}
          >
            <Dices className={`h-6 w-6 mr-2 ${isRolling ? 'animate-spin' : ''}`} />
            {isRolling ? 'Rolling...' : 'Roll Dice'}
          </Button>

          {/* Current Roll Result */}
          {currentRoll && (
            <div
              className={`p-6 rounded-md text-center transition-all ${
                isNatural20
                  ? 'bg-green-500/20 border-2 border-green-500'
                  : isNatural1
                  ? 'bg-red-500/20 border-2 border-red-500'
                  : 'bg-muted/50'
              }`}
            >
              {isNatural20 && (
                <p className="text-green-500 font-bold text-sm mb-2">CRITICAL HIT!</p>
              )}
              {isNatural1 && (
                <p className="text-red-500 font-bold text-sm mb-2">CRITICAL FAIL!</p>
              )}
              <div className="flex items-center justify-center gap-2 mb-2">
                {currentRoll.results.map((result, i) => (
                  <span
                    key={i}
                    className={`inline-flex items-center justify-center w-10 h-10 rounded-md font-mono font-bold text-lg ${
                      result === selectedDice.sides
                        ? 'bg-green-500 text-white'
                        : result === 1
                        ? 'bg-red-500 text-white'
                        : `${selectedDice.color} text-white`
                    }`}
                  >
                    {result}
                  </span>
                ))}
                {modifier !== 0 && (
                  <span className="text-lg font-mono text-muted-foreground">
                    {modifier > 0 ? `+${modifier}` : modifier}
                  </span>
                )}
              </div>
              <p className="text-4xl font-bold font-mono">{currentRoll.total}</p>
            </div>
          )}

          {/* Roll History */}
          {history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-medium">
                  <History className="h-4 w-4" />
                  Roll History
                </div>
                <Button variant="ghost" size="sm" onClick={clearHistory}>
                  <RotateCcw className="h-3 w-3 mr-1" />
                  Clear
                </Button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {history.map((roll, index) => (
                  <div
                    key={roll.id}
                    className={`flex items-center justify-between p-2 rounded text-sm ${
                      index === 0 ? 'bg-muted' : 'bg-muted/30'
                    }`}
                  >
                    <span className="font-mono">{roll.dice}</span>
                    <span className="text-muted-foreground">
                      [{roll.results.join(', ')}]
                    </span>
                    <span className="font-bold font-mono">{roll.total}</span>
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
          <CardTitle className="text-base">Pattern: Dice Roller</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Roll multiple dice with modifier
function rollDice(sides: number, quantity: number, modifier: number) {
  const results = Array.from(
    { length: quantity },
    () => Math.floor(Math.random() * sides) + 1
  );
  const total = results.reduce((a, b) => a + b, 0) + modifier;
  return { results, total };
}

// Example: 2d6+3
const { results, total } = rollDice(6, 2, 3);
// results: [4, 5], total: 12

// Animate the roll
const interval = setInterval(() => {
  setDisplayValue(Math.floor(Math.random() * sides) + 1);
}, 50);
setTimeout(() => clearInterval(interval), 500);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
