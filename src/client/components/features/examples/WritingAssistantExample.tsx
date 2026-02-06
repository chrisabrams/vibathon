import { useState } from 'react';
import { PenLine, Loader2, Sparkles, Copy, Check, RotateCcw } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const CONTENT_TYPES = [
  { id: 'email', label: 'Email', icon: '📧' },
  { id: 'tweet', label: 'Tweet/Post', icon: '🐦' },
  { id: 'linkedin', label: 'LinkedIn', icon: '💼' },
  { id: 'message', label: 'Message', icon: '💬' },
];

const TONES = [
  { id: 'professional', label: 'Professional', description: 'Formal and business-like' },
  { id: 'casual', label: 'Casual', description: 'Friendly and relaxed' },
  { id: 'enthusiastic', label: 'Enthusiastic', description: 'Energetic and excited' },
  { id: 'empathetic', label: 'Empathetic', description: 'Understanding and supportive' },
  { id: 'persuasive', label: 'Persuasive', description: 'Convincing and compelling' },
  { id: 'funny', label: 'Funny', description: 'Humorous and witty' },
];

export function WritingAssistantExample() {
  const [contentType, setContentType] = useState('email');
  const [tone, setTone] = useState('professional');
  const [topic, setTopic] = useState('');
  const [context, setContext] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const writeMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      setResult(data.content);
    },
  });

  const handleGenerate = () => {
    if (!topic.trim()) return;

    const typeInstructions = {
      email: 'Write a complete email with subject line, greeting, body, and sign-off.',
      tweet: 'Write a tweet or social media post. Keep it under 280 characters. Include relevant hashtags.',
      linkedin: 'Write a LinkedIn post. Professional but engaging. Can be longer form.',
      message: 'Write a direct message or text. Keep it conversational and concise.',
    };

    const toneInstructions = {
      professional: 'Use formal, business-appropriate language.',
      casual: 'Use friendly, relaxed language like talking to a friend.',
      enthusiastic: 'Use energetic, excited language with positive energy.',
      empathetic: 'Use understanding, supportive language that shows care.',
      persuasive: 'Use compelling language that motivates action.',
      funny: 'Use humor and wit while still conveying the message.',
    };

    const prompt = `${typeInstructions[contentType as keyof typeof typeInstructions]}

Tone: ${toneInstructions[tone as keyof typeof toneInstructions]}

Topic/Purpose: ${topic}
${context ? `\nAdditional context: ${context}` : ''}

Write the ${contentType} now:`;

    writeMutation.mutate({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are a helpful writing assistant. Generate content based on the user\'s specifications. Be concise and on-point.',
        },
        { role: 'user', content: prompt },
      ],
    });
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerate = () => {
    handleGenerate();
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Writing Assistant</CardTitle>
          <CardDescription>
            Generate emails, tweets, and messages with customizable tone
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Content Type */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Content Type</label>
            <div className="flex flex-wrap gap-2">
              {CONTENT_TYPES.map((type) => (
                <button
                  key={type.id}
                  onClick={() => setContentType(type.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-md border transition-colors ${
                    contentType === type.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <span>{type.icon}</span>
                  <span className="text-sm font-medium">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Tone Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Tone</label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTone(t.id)}
                  className={`p-2 rounded-md border text-left transition-colors ${
                    tone === t.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="font-medium text-sm">{t.label}</div>
                  <div className="text-xs text-muted-foreground">{t.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Topic Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Topic / Purpose</label>
            <Input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Thank a colleague for their help on a project"
            />
          </div>

          {/* Context Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Additional Context (Optional)</label>
            <Textarea
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Any extra details, recipient info, or specific points to include..."
              rows={2}
            />
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={writeMutation.isPending || !topic.trim()}
            className="w-full"
          >
            {writeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Writing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate {CONTENT_TYPES.find((t) => t.id === contentType)?.label}
              </>
            )}
          </Button>

          {/* Error Display */}
          {writeMutation.isError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{writeMutation.error.message}</p>
            </div>
          )}

          {/* Result */}
          {result && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium flex items-center gap-2">
                  <PenLine className="h-4 w-4" />
                  Generated Content
                </label>
                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={handleRegenerate}>
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={handleCopy}>
                    {copied ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
              <div className="p-4 bg-muted/30 rounded-md border">
                <p className="text-sm whitespace-pre-wrap">{result}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Writing Assistant</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Customize output with content type and tone
const prompt = \`Write a \${contentType}.
Tone: \${toneDescriptions[tone]}
Topic: \${topic}
Context: \${context}\`;

const response = await openrouter.chat({
  model: 'openai/gpt-4o-mini',
  messages: [
    { role: 'system', content: 'You are a writing assistant.' },
    { role: 'user', content: prompt }
  ]
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
