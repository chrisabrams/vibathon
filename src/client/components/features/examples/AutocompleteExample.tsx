import { useState, useEffect, useRef } from 'react';
import { Search, Loader2, X, User } from 'lucide-react';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface SearchResult {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

const SAMPLE_USERS: SearchResult[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com' },
  { id: '3', name: 'Carol Williams', email: 'carol@example.com' },
  { id: '4', name: 'David Brown', email: 'david@example.com' },
  { id: '5', name: 'Emma Davis', email: 'emma@example.com' },
  { id: '6', name: 'Frank Miller', email: 'frank@example.com' },
  { id: '7', name: 'Grace Wilson', email: 'grace@example.com' },
  { id: '8', name: 'Henry Taylor', email: 'henry@example.com' },
  { id: '9', name: 'Ivy Anderson', email: 'ivy@example.com' },
  { id: '10', name: 'Jack Thomas', email: 'jack@example.com' },
];

export function AutocompleteExample() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [selected, setSelected] = useState<SearchResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      return;
    }

    setLoading(true);
    const timeoutId = setTimeout(() => {
      // Simulate API call with local filtering
      const filtered = SAMPLE_USERS.filter(
        (user) =>
          user.name.toLowerCase().includes(query.toLowerCase()) ||
          user.email.toLowerCase().includes(query.toLowerCase())
      );
      setResults(filtered);
      setIsOpen(true);
      setLoading(false);
      setSelectedIndex(-1);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query]);

  const handleSelect = (user: SearchResult) => {
    setSelected(user);
    setQuery(user.name);
    setIsOpen(false);
  };

  const handleClear = () => {
    setQuery('');
    setSelected(null);
    setResults([]);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : prev));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0 && results[selectedIndex]) {
          handleSelect(results[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        break;
    }
  };

  // Scroll selected item into view
  useEffect(() => {
    if (selectedIndex >= 0 && listRef.current) {
      const item = listRef.current.children[selectedIndex] as HTMLElement;
      item?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Autocomplete</CardTitle>
          <CardDescription>
            Search input with debounced suggestions and keyboard navigation
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Autocomplete Input */}
          <div className="relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelected(null);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => query && results.length > 0 && setIsOpen(true)}
                onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                placeholder="Search users..."
                className="pl-9 pr-9"
              />
              {loading && (
                <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
              )}
              {!loading && query && (
                <button
                  onClick={handleClear}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Dropdown */}
            {isOpen && results.length > 0 && (
              <ul
                ref={listRef}
                className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-60 overflow-auto"
              >
                {results.map((user, index) => (
                  <li
                    key={user.id}
                    onClick={() => handleSelect(user)}
                    className={`px-3 py-2 cursor-pointer flex items-center gap-3 ${
                      index === selectedIndex ? 'bg-accent' : 'hover:bg-muted'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {isOpen && query && results.length === 0 && !loading && (
              <div className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg p-4 text-center text-muted-foreground text-sm">
                No users found
              </div>
            )}
          </div>

          {/* Selected Display */}
          {selected && (
            <div className="p-4 border rounded-md bg-muted/30">
              <p className="text-sm font-medium mb-2">Selected User:</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{selected.name}</p>
                  <p className="text-sm text-muted-foreground">{selected.email}</p>
                </div>
              </div>
            </div>
          )}

          <div className="text-xs text-muted-foreground space-y-1">
            <p>Try searching for "alice", "bob", or any name</p>
            <p>Use arrow keys to navigate, Enter to select, Escape to close</p>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Debounced Autocomplete</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Debounced search with useEffect
useEffect(() => {
  if (!query.trim()) {
    setResults([]);
    return;
  }

  setLoading(true);
  const timeoutId = setTimeout(async () => {
    // API call or local filter
    const data = await searchUsers(query);
    setResults(data);
    setLoading(false);
  }, 300); // 300ms debounce

  return () => clearTimeout(timeoutId);
}, [query]);

// Keyboard navigation
const handleKeyDown = (e: KeyboardEvent) => {
  switch (e.key) {
    case 'ArrowDown':
      setSelectedIndex(prev => prev + 1);
      break;
    case 'Enter':
      handleSelect(results[selectedIndex]);
      break;
  }
};`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
