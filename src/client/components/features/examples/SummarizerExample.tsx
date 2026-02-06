import { useState } from 'react';
import { FileText, Loader2, Sparkles, Copy, Check } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const SUMMARY_STYLES = [
  { id: 'brief', label: 'Brief', description: '1-2 sentences' },
  { id: 'detailed', label: 'Detailed', description: 'Key points with context' },
  { id: 'bullets', label: 'Bullet Points', description: 'List format' },
  { id: 'eli5', label: 'ELI5', description: 'Simple explanation' },
];

const SAMPLE_TEXT = `Artificial intelligence (AI) has rapidly evolved from a niche field of computer science into one of the most transformative technologies of our time. Machine learning, a subset of AI, enables systems to learn and improve from experience without being explicitly programmed. Deep learning, which uses neural networks with many layers, has driven recent breakthroughs in image recognition, natural language processing, and game playing.

The applications of AI are vast and growing. In healthcare, AI systems can analyze medical images to detect diseases earlier than human doctors. In finance, algorithms trade stocks and detect fraud. In transportation, self-driving cars promise to revolutionize how we travel. Virtual assistants like Siri and Alexa have become household fixtures.

However, AI also raises important ethical concerns. Issues of bias in AI systems, job displacement due to automation, privacy concerns from facial recognition, and the potential for misuse in surveillance and autonomous weapons all require careful consideration. As AI becomes more powerful, ensuring it remains beneficial and aligned with human values becomes increasingly important.`;

export function SummarizerExample() {
  const [text, setText] = useState('');
  const [style, setStyle] = useState('brief');
  const [summary, setSummary] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const summarizeMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      setSummary(data.content);
    },
  });

  const handleSummarize = () => {
    if (!text.trim()) return;

    const styleInstructions = {
      brief: 'Provide a brief 1-2 sentence summary capturing the main point.',
      detailed: 'Provide a detailed summary covering all key points with context. Use 2-3 paragraphs.',
      bullets: 'Summarize as a bullet-point list of the key takeaways. Use 4-6 bullet points.',
      eli5: 'Explain this like I\'m 5 years old. Use simple words and analogies.',
    };

    summarizeMutation.mutate({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a helpful assistant that summarizes text. ${styleInstructions[style as keyof typeof styleInstructions]}`,
        },
        {
          role: 'user',
          content: `Please summarize the following text:\n\n${text}`,
        },
      ],
    });
  };

  const handleCopy = () => {
    if (!summary) return;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Summarizer</CardTitle>
          <CardDescription>
            Condense long articles and documents into concise summaries
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Input Text */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Text to Summarize</label>
              <span className="text-xs text-muted-foreground">{wordCount} words</span>
            </div>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste an article, document, or any text you want to summarize..."
              rows={8}
              className="font-mono text-sm"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => setText(SAMPLE_TEXT)}
              className="text-xs"
            >
              Load sample text
            </Button>
          </div>

          {/* Summary Style */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Summary Style</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {SUMMARY_STYLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setStyle(s.id)}
                  className={`p-3 rounded-md border text-left transition-colors ${
                    style === s.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="font-medium text-sm">{s.label}</div>
                  <div className="text-xs text-muted-foreground">{s.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Summarize Button */}
          <Button
            onClick={handleSummarize}
            disabled={summarizeMutation.isPending || !text.trim()}
            className="w-full"
          >
            {summarizeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Summarizing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Summarize
              </>
            )}
          </Button>

          {/* Error Display */}
          {summarizeMutation.isError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{summarizeMutation.error.message}</p>
            </div>
          )}

          {/* Summary Result */}
          {summary && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Summary
                </label>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <div className="p-4 bg-muted/30 rounded-md">
                <p className="text-sm whitespace-pre-wrap">{summary}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Text Summarization</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Summarize with style options
const styles = {
  brief: 'Provide a 1-2 sentence summary.',
  bullets: 'Summarize as bullet points.',
  eli5: 'Explain like I\\'m 5 years old.',
};

const response = await openrouter.chat({
  model: 'openai/gpt-4o-mini',
  messages: [
    { role: 'system', content: styles[selectedStyle] },
    { role: 'user', content: \`Summarize: \${text}\` }
  ]
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
