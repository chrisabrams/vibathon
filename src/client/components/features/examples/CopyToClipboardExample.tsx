import { useState } from 'react';
import { Copy, Check, Link, Code, Key, Mail } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

function useCopyToClipboard() {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(text);
      setTimeout(() => setCopiedText(null), 2000);
      return true;
    } catch (err) {
      console.error('Failed to copy:', err);
      return false;
    }
  };

  return { copiedText, copy };
}

interface CopyButtonProps {
  text: string;
  onCopy?: () => void;
}

function CopyButton({ text, onCopy }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    onCopy?.();
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button variant="ghost" size="icon" onClick={handleCopy} className="h-8 w-8">
      {copied ? (
        <Check className="h-4 w-4 text-green-500" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  );
}

export function CopyToClipboardExample() {
  const { copiedText, copy } = useCopyToClipboard();
  const [customText, setCustomText] = useState('');

  const sampleItems = [
    { icon: Link, label: 'URL', value: 'https://example.com/share/abc123' },
    { icon: Code, label: 'Code', value: 'npm install @tanstack/react-query' },
    { icon: Key, label: 'API Key', value: 'sk_live_abc123xyz789def456' },
    { icon: Mail, label: 'Email', value: 'hello@example.com' },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Copy to Clipboard</CardTitle>
          <CardDescription>
            One-click copy with visual feedback using the Clipboard API
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Custom Text Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Copy custom text</label>
            <div className="flex gap-2">
              <Input
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Enter text to copy..."
                className="flex-1"
              />
              <Button
                onClick={() => copy(customText)}
                disabled={!customText}
                className="min-w-[100px]"
              >
                {copiedText === customText ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Pre-filled Examples */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Quick copy examples</label>
            <div className="space-y-2">
              {sampleItems.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-3 p-3 border rounded-md bg-muted/30"
                >
                  <item.icon className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground">{item.label}</p>
                    <p className="text-sm font-mono truncate">{item.value}</p>
                  </div>
                  <CopyButton text={item.value} />
                </div>
              ))}
            </div>
          </div>

          {/* Inline Copy Pattern */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Inline copy pattern</label>
            <div className="p-4 border rounded-md bg-muted/30">
              <p className="text-sm mb-2">Your referral code:</p>
              <div className="flex items-center gap-2">
                <code className="flex-1 px-3 py-2 bg-background border rounded text-sm font-mono">
                  FRIEND2024
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copy('FRIEND2024')}
                >
                  {copiedText === 'FRIEND2024' ? (
                    <>
                      <Check className="h-4 w-4 mr-1 text-green-500" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 mr-1" />
                      Copy
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>

          {/* Copy Feedback Toast Style */}
          {copiedText && (
            <div className="fixed bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-md shadow-lg animate-in slide-in-from-bottom-2">
              <Check className="h-4 w-4" />
              <span className="text-sm">Copied to clipboard</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Copy to Clipboard</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Simple copy function
const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Failed to copy:', err);
    return false;
  }
};

// Custom hook with feedback state
function useCopyToClipboard() {
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return { copiedText, copy };
}

// Usage
const { copiedText, copy } = useCopyToClipboard();

<Button onClick={() => copy('Hello!')}>
  {copiedText ? <Check /> : <Copy />}
  {copiedText ? 'Copied!' : 'Copy'}
</Button>`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
