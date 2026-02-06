import { useState } from 'react';
import { RefreshCw, Copy, Check, Dices, User, Palette, Key, Hash } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

// Random generation utilities
const generators = {
  uuid: () => crypto.randomUUID(),

  name: () => {
    const firstNames = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Riley', 'Quinn', 'Avery', 'Skyler', 'Dakota'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Wilson', 'Moore'];
    return `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  },

  username: () => {
    const adjectives = ['Swift', 'Brave', 'Clever', 'Mighty', 'Silent', 'Golden', 'Cosmic', 'Shadow', 'Crystal', 'Thunder'];
    const nouns = ['Wolf', 'Eagle', 'Phoenix', 'Dragon', 'Tiger', 'Falcon', 'Raven', 'Lion', 'Hawk', 'Bear'];
    const number = Math.floor(Math.random() * 999);
    return `${adjectives[Math.floor(Math.random() * adjectives.length)]}${nouns[Math.floor(Math.random() * nouns.length)]}${number}`;
  },

  email: () => {
    const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'example.com'];
    const username = generators.username().toLowerCase();
    return `${username}@${domains[Math.floor(Math.random() * domains.length)]}`;
  },

  color: () => {
    const hex = Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    return `#${hex}`;
  },

  password: (length = 16) => {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    return Array.from({ length }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  },

  number: (min: number, max: number) => {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  hexString: (length = 32) => {
    return Array.from({ length }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  },

  avatar: () => {
    const styles = ['adventurer', 'avataaars', 'bottts', 'fun-emoji', 'lorelei', 'micah', 'miniavs', 'personas'];
    const style = styles[Math.floor(Math.random() * styles.length)];
    const seed = Math.random().toString(36).substring(7);
    return `https://api.dicebear.com/7.x/${style}/svg?seed=${seed}`;
  },
};

interface GeneratorItem {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  generate: () => string;
  description: string;
}

const generatorItems: GeneratorItem[] = [
  { id: 'uuid', icon: Hash, label: 'UUID', generate: generators.uuid, description: 'Unique identifier' },
  { id: 'name', icon: User, label: 'Full Name', generate: generators.name, description: 'Random person name' },
  { id: 'username', icon: User, label: 'Username', generate: generators.username, description: 'Gaming-style username' },
  { id: 'color', icon: Palette, label: 'Color', generate: generators.color, description: 'Random hex color' },
  { id: 'password', icon: Key, label: 'Password', generate: () => generators.password(16), description: '16-char secure password' },
  { id: 'hex', icon: Hash, label: 'Hex String', generate: () => generators.hexString(32), description: '32-char hex string' },
];

export function RandomGeneratorExample() {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    generatorItems.forEach((item) => {
      initial[item.id] = item.generate();
    });
    return initial;
  });

  const [copied, setCopied] = useState<string | null>(null);
  const [numberMin, setNumberMin] = useState('1');
  const [numberMax, setNumberMax] = useState('100');
  const [randomNumber, setRandomNumber] = useState<number | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(generators.avatar());

  const regenerate = (id: string) => {
    const item = generatorItems.find((i) => i.id === id);
    if (item) {
      setValues((prev) => ({ ...prev, [id]: item.generate() }));
    }
  };

  const regenerateAll = () => {
    const newValues: Record<string, string> = {};
    generatorItems.forEach((item) => {
      newValues[item.id] = item.generate();
    });
    setValues(newValues);
    setRandomNumber(generators.number(parseInt(numberMin) || 1, parseInt(numberMax) || 100));
    setAvatarUrl(generators.avatar());
  };

  const copyValue = async (id: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const generateNumber = () => {
    const min = parseInt(numberMin) || 1;
    const max = parseInt(numberMax) || 100;
    setRandomNumber(generators.number(min, max));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Random Generator</CardTitle>
              <CardDescription>
                Generate random names, UUIDs, colors, passwords, and more
              </CardDescription>
            </div>
            <Button onClick={regenerateAll} variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Regenerate All
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Generator Grid */}
          <div className="grid gap-3">
            {generatorItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 border rounded-md bg-muted/30"
              >
                <div className="p-2 bg-primary/10 rounded-md">
                  <item.icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{item.label}</p>
                    <span className="text-xs text-muted-foreground">{item.description}</span>
                  </div>
                  <p className="text-sm font-mono truncate flex items-center gap-2">
                    {item.id === 'color' && (
                      <span
                        className="inline-block w-4 h-4 rounded border"
                        style={{ backgroundColor: values[item.id] }}
                      />
                    )}
                    {values[item.id]}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => regenerate(item.id)}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => copyValue(item.id, values[item.id])}
                  >
                    {copied === item.id ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Random Number Generator */}
          <div className="p-4 border rounded-md space-y-3">
            <div className="flex items-center gap-2">
              <Dices className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Random Number</span>
            </div>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                value={numberMin}
                onChange={(e) => setNumberMin(e.target.value)}
                placeholder="Min"
                className="w-24"
              />
              <span className="text-muted-foreground">to</span>
              <Input
                type="number"
                value={numberMax}
                onChange={(e) => setNumberMax(e.target.value)}
                placeholder="Max"
                className="w-24"
              />
              <Button onClick={generateNumber}>Generate</Button>
              {randomNumber !== null && (
                <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-md">
                  <span className="text-2xl font-bold text-primary">{randomNumber}</span>
                </div>
              )}
            </div>
          </div>

          {/* Random Avatar */}
          <div className="p-4 border rounded-md space-y-3">
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium">Random Avatar (DiceBear)</span>
            </div>
            <div className="flex items-center gap-4">
              <img
                src={avatarUrl}
                alt="Random avatar"
                className="w-16 h-16 rounded-full border bg-muted"
              />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground mb-2 font-mono truncate">{avatarUrl}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setAvatarUrl(generators.avatar())}>
                    <RefreshCw className="h-3 w-3 mr-1" />
                    New Avatar
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyValue('avatar', avatarUrl)}
                  >
                    {copied === 'avatar' ? (
                      <Check className="h-3 w-3 mr-1 text-green-500" />
                    ) : (
                      <Copy className="h-3 w-3 mr-1" />
                    )}
                    Copy URL
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Random Generation</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// UUID (built-in)
const uuid = crypto.randomUUID();

// Random number in range
const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

// Random hex color
const randomColor = () =>
  '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');

// Random password
const randomPassword = (length = 16) => {
  const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
  return Array.from({ length }, () =>
    chars[Math.floor(Math.random() * chars.length)]
  ).join('');
};

// Random item from array
const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

// Random avatar (DiceBear API)
const avatarUrl = \`https://api.dicebear.com/7.x/avataaars/svg?seed=\${Math.random()}\`;`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
