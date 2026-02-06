import { useState } from 'react';
import { Copy, Check, AlertCircle, CheckCircle, Minimize2, Maximize2, Trash2 } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const SAMPLE_JSON = {
  user: {
    id: 1,
    name: "John Doe",
    email: "john@example.com",
    roles: ["admin", "user"],
    settings: {
      theme: "dark",
      notifications: true
    }
  },
  timestamp: "2024-01-15T10:30:00Z"
};

export function JsonFormatterExample() {
  const [input, setInput] = useState(JSON.stringify(SAMPLE_JSON));
  const [output, setOutput] = useState(JSON.stringify(SAMPLE_JSON, null, 2));
  const [error, setError] = useState<string | null>(null);
  const [isValid, setIsValid] = useState(true);
  const [indentSize, setIndentSize] = useState(2);
  const [copied, setCopied] = useState(false);

  const formatJson = (minify = false) => {
    try {
      const parsed = JSON.parse(input);
      const formatted = minify
        ? JSON.stringify(parsed)
        : JSON.stringify(parsed, null, indentSize);
      setOutput(formatted);
      setError(null);
      setIsValid(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
      setIsValid(false);
    }
  };

  const validateJson = () => {
    try {
      JSON.parse(input);
      setError(null);
      setIsValid(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid JSON');
      setIsValid(false);
    }
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    // Auto-validate on change
    try {
      JSON.parse(value);
      setError(null);
      setIsValid(true);
    } catch {
      setIsValid(false);
    }
  };

  const copyOutput = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = () => {
    const sample = JSON.stringify(SAMPLE_JSON);
    setInput(sample);
    setOutput(JSON.stringify(SAMPLE_JSON, null, indentSize));
    setError(null);
    setIsValid(true);
  };

  const clearAll = () => {
    setInput('');
    setOutput('');
    setError(null);
    setIsValid(true);
  };

  const getStats = () => {
    try {
      const parsed = JSON.parse(input);
      const keys = JSON.stringify(parsed).match(/"[^"]+"\s*:/g)?.length || 0;
      const arrays = JSON.stringify(parsed).match(/\[/g)?.length || 0;
      const objects = JSON.stringify(parsed).match(/\{/g)?.length || 0;
      return { keys, arrays, objects, size: input.length };
    } catch {
      return null;
    }
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>JSON Formatter</CardTitle>
          <CardDescription>
            Pretty print, minify, and validate JSON with syntax highlighting
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Actions Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={() => formatJson(false)} size="sm">
              <Maximize2 className="h-4 w-4 mr-1" />
              Format
            </Button>
            <Button onClick={() => formatJson(true)} variant="outline" size="sm">
              <Minimize2 className="h-4 w-4 mr-1" />
              Minify
            </Button>
            <Button onClick={validateJson} variant="outline" size="sm">
              {isValid ? (
                <CheckCircle className="h-4 w-4 mr-1 text-green-500" />
              ) : (
                <AlertCircle className="h-4 w-4 mr-1 text-destructive" />
              )}
              Validate
            </Button>
            <div className="flex items-center gap-2 ml-auto">
              <label className="text-xs text-muted-foreground">Indent:</label>
              <select
                value={indentSize}
                onChange={(e) => setIndentSize(parseInt(e.target.value))}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
              >
                <option value={2}>2 spaces</option>
                <option value={4}>4 spaces</option>
                <option value={1}>Tab</option>
              </select>
            </div>
            <Button onClick={loadSample} variant="ghost" size="sm">
              Sample
            </Button>
            <Button onClick={clearAll} variant="ghost" size="sm">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Input/Output Grid */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Input */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Input</label>
                <span className="text-xs text-muted-foreground">
                  {input.length} chars
                </span>
              </div>
              <textarea
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Paste your JSON here..."
                className={`w-full h-64 p-3 rounded-md border bg-background font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring ${
                  error ? 'border-destructive' : ''
                }`}
                spellCheck={false}
              />
            </div>

            {/* Output */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Output</label>
                <Button variant="ghost" size="sm" onClick={copyOutput} className="h-7">
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 mr-1 text-green-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
              <textarea
                value={output}
                readOnly
                className="w-full h-64 p-3 rounded-md border bg-muted/30 font-mono text-sm resize-none focus:outline-none"
                spellCheck={false}
              />
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-destructive">Invalid JSON</p>
                <p className="text-xs text-destructive/80 font-mono">{error}</p>
              </div>
            </div>
          )}

          {/* Stats */}
          {stats && isValid && (
            <div className="flex flex-wrap gap-4 p-3 bg-muted/30 rounded-md">
              <div className="text-center">
                <p className="text-lg font-bold">{stats.keys}</p>
                <p className="text-xs text-muted-foreground">Keys</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold">{stats.objects}</p>
                <p className="text-xs text-muted-foreground">Objects</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold">{stats.arrays}</p>
                <p className="text-xs text-muted-foreground">Arrays</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold">{stats.size}</p>
                <p className="text-xs text-muted-foreground">Bytes</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: JSON Formatting</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Parse and validate JSON
const validateJSON = (str: string) => {
  try {
    JSON.parse(str);
    return { valid: true, error: null };
  } catch (err) {
    return { valid: false, error: err.message };
  }
};

// Pretty print (format)
const formatJSON = (str: string, indent = 2) => {
  const parsed = JSON.parse(str);
  return JSON.stringify(parsed, null, indent);
};

// Minify
const minifyJSON = (str: string) => {
  const parsed = JSON.parse(str);
  return JSON.stringify(parsed);
};

// Safe parse with default
const safeParse = <T>(str: string, fallback: T): T => {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
};

// Usage
const result = validateJSON('{"name": "John"}');
if (result.valid) {
  console.log(formatJSON('{"name":"John"}'));
  // Output: {
  //   "name": "John"
  // }
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
