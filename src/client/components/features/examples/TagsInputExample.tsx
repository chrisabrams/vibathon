import { useState, useRef, KeyboardEvent } from 'react';
import { X, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const SUGGESTED_TAGS = [
  'React',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Python',
  'GraphQL',
  'REST API',
  'PostgreSQL',
  'MongoDB',
  'Docker',
  'Kubernetes',
  'AWS',
];

const TAG_COLORS = [
  'bg-blue-500/10 text-blue-500 border-blue-500/30',
  'bg-green-500/10 text-green-500 border-green-500/30',
  'bg-purple-500/10 text-purple-500 border-purple-500/30',
  'bg-orange-500/10 text-orange-500 border-orange-500/30',
  'bg-pink-500/10 text-pink-500 border-pink-500/30',
  'bg-cyan-500/10 text-cyan-500 border-cyan-500/30',
];

function getTagColor(tag: string): string {
  const hash = tag.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return TAG_COLORS[hash % TAG_COLORS.length];
}

export function TagsInputExample() {
  const [tags, setTags] = useState<string[]>(['React', 'TypeScript']);
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addTag = (tag: string) => {
    const trimmedTag = tag.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
    }
    setInputValue('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      addTag(inputValue);
    } else if (e.key === 'Backspace' && !inputValue && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const filteredSuggestions = SUGGESTED_TAGS.filter(
    (tag) =>
      !tags.includes(tag) &&
      tag.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Tags Input</CardTitle>
          <CardDescription>
            Multi-value input with tag chips, suggestions, and keyboard support
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Tags Input Field */}
          <div className="relative">
            <div
              className="min-h-[42px] p-2 border rounded-md flex flex-wrap gap-2 cursor-text bg-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2"
              onClick={() => inputRef.current?.focus()}
            >
              {tags.map((tag) => (
                <span
                  key={tag}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-sm border ${getTagColor(tag)}`}
                >
                  {tag}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeTag(tag);
                    }}
                    className="hover:bg-black/10 rounded-full p-0.5"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  setShowSuggestions(true);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                placeholder={tags.length === 0 ? 'Add tags...' : ''}
                className="flex-1 min-w-[100px] outline-none bg-transparent text-sm"
              />
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && filteredSuggestions.length > 0 && (
              <ul className="absolute z-10 w-full mt-1 bg-background border rounded-md shadow-lg max-h-48 overflow-auto">
                {filteredSuggestions.map((tag) => (
                  <li
                    key={tag}
                    onClick={() => addTag(tag)}
                    className="px-3 py-2 cursor-pointer hover:bg-muted flex items-center justify-between"
                  >
                    <span className="text-sm">{tag}</span>
                    <Plus className="h-4 w-4 text-muted-foreground" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quick Add Buttons */}
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Quick add:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_TAGS.filter((tag) => !tags.includes(tag))
                .slice(0, 6)
                .map((tag) => (
                  <button
                    key={tag}
                    onClick={() => addTag(tag)}
                    className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
                  >
                    + {tag}
                  </button>
                ))}
            </div>
          </div>

          {/* Output Display */}
          <div className="p-3 bg-muted/30 rounded-md">
            <p className="text-xs text-muted-foreground mb-2">Current tags array:</p>
            <code className="text-xs">{JSON.stringify(tags)}</code>
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <p>Type and press Enter to add a tag</p>
            <p>Press Backspace with empty input to remove the last tag</p>
            <p>Click the X on a tag to remove it</p>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Tags Input</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`const [tags, setTags] = useState<string[]>([]);
const [inputValue, setInputValue] = useState('');

const addTag = (tag: string) => {
  if (tag.trim() && !tags.includes(tag)) {
    setTags([...tags, tag.trim()]);
  }
  setInputValue('');
};

const removeTag = (tagToRemove: string) => {
  setTags(tags.filter(tag => tag !== tagToRemove));
};

const handleKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Enter' && inputValue) {
    e.preventDefault();
    addTag(inputValue);
  } else if (e.key === 'Backspace' && !inputValue && tags.length) {
    removeTag(tags[tags.length - 1]);
  }
};

// Render tags as removable chips
{tags.map(tag => (
  <span key={tag} className="tag">
    {tag}
    <button onClick={() => removeTag(tag)}>×</button>
  </span>
))}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
