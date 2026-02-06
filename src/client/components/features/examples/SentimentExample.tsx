import { useState } from 'react';
import { Heart, Loader2, Sparkles, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface SentimentResult {
  sentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
  confidence: number;
  emotions: { emotion: string; score: number }[];
  summary: string;
}

const SAMPLE_TEXTS = [
  "I absolutely love this product! It exceeded all my expectations and the customer service was fantastic.",
  "This is the worst experience I've ever had. Complete waste of money and time. Never buying again.",
  "The meeting was scheduled for 3pm in the conference room. Please bring your laptop.",
  "I'm happy with most features, but the battery life is disappointing. Mixed feelings overall.",
];

export function SentimentExample() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<SentimentResult | null>(null);

  const analyzeMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      try {
        const jsonMatch = data.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          setResult(parsed);
        }
      } catch {
        setResult(null);
      }
    },
  });

  const handleAnalyze = () => {
    if (!text.trim()) return;

    analyzeMutation.mutate({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a sentiment analysis expert. Analyze the given text and return ONLY a valid JSON object with this structure:
{
  "sentiment": "positive" | "negative" | "neutral" | "mixed",
  "confidence": 0.0-1.0,
  "emotions": [
    { "emotion": "joy", "score": 0.0-1.0 },
    { "emotion": "anger", "score": 0.0-1.0 },
    ...
  ],
  "summary": "Brief explanation of the sentiment"
}

Include 3-5 relevant emotions. Common emotions: joy, sadness, anger, fear, surprise, disgust, trust, anticipation.`,
        },
        {
          role: 'user',
          content: `Analyze the sentiment of this text:\n\n${text}`,
        },
      ],
    });
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <TrendingUp className="h-6 w-6 text-green-500" />;
      case 'negative':
        return <TrendingDown className="h-6 w-6 text-red-500" />;
      case 'mixed':
        return <TrendingUp className="h-6 w-6 text-yellow-500" />;
      default:
        return <Minus className="h-6 w-6 text-gray-500" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'negative':
        return 'text-red-500 bg-red-500/10 border-red-500/20';
      case 'mixed':
        return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
      default:
        return 'text-gray-500 bg-gray-500/10 border-gray-500/20';
    }
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis: Record<string, string> = {
      joy: '😊',
      sadness: '😢',
      anger: '😠',
      fear: '😨',
      surprise: '😮',
      disgust: '🤢',
      trust: '🤝',
      anticipation: '🤔',
      love: '❤️',
      excitement: '🎉',
      frustration: '😤',
      satisfaction: '😌',
      disappointment: '😞',
      confidence: '💪',
      neutral: '😐',
    };
    return emojis[emotion.toLowerCase()] || '•';
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Sentiment Analyzer</CardTitle>
          <CardDescription>
            Analyze text for emotional tone and sentiment with confidence scores
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Text Input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Text to Analyze</label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to analyze its sentiment..."
              rows={4}
            />
            <div className="flex flex-wrap gap-2">
              {SAMPLE_TEXTS.map((sample, i) => (
                <button
                  key={i}
                  onClick={() => setText(sample)}
                  className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
                >
                  Sample {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending || !text.trim()}
            className="w-full"
          >
            {analyzeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Analyze Sentiment
              </>
            )}
          </Button>

          {/* Error Display */}
          {analyzeMutation.isError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{analyzeMutation.error.message}</p>
            </div>
          )}

          {/* Results */}
          {result && (
            <div className="space-y-4">
              {/* Overall Sentiment */}
              <div className={`p-4 rounded-md border ${getSentimentColor(result.sentiment)}`}>
                <div className="flex items-center gap-3">
                  {getSentimentIcon(result.sentiment)}
                  <div>
                    <div className="font-semibold capitalize text-lg">
                      {result.sentiment}
                    </div>
                    <div className="text-sm opacity-80">
                      {Math.round(result.confidence * 100)}% confidence
                    </div>
                  </div>
                </div>
              </div>

              {/* Confidence Bar */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Confidence</span>
                  <span>{Math.round(result.confidence * 100)}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      result.sentiment === 'positive'
                        ? 'bg-green-500'
                        : result.sentiment === 'negative'
                        ? 'bg-red-500'
                        : result.sentiment === 'mixed'
                        ? 'bg-yellow-500'
                        : 'bg-gray-500'
                    }`}
                    style={{ width: `${result.confidence * 100}%` }}
                  />
                </div>
              </div>

              {/* Emotions */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Detected Emotions
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {result.emotions.map((emotion, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 rounded-md bg-muted/50"
                    >
                      <span className="text-sm flex items-center gap-2">
                        <span>{getEmotionEmoji(emotion.emotion)}</span>
                        <span className="capitalize">{emotion.emotion}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${emotion.score * 100}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-8">
                          {Math.round(emotion.score * 100)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary */}
              <div className="space-y-1">
                <label className="text-sm font-medium">Analysis Summary</label>
                <p className="text-sm text-muted-foreground p-3 bg-muted/30 rounded-md">
                  {result.summary}
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Structured Sentiment Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Request structured sentiment analysis
const response = await openrouter.chat({
  model: 'openai/gpt-4o-mini',
  messages: [{
    role: 'system',
    content: \`Analyze sentiment. Return JSON:
{
  "sentiment": "positive|negative|neutral|mixed",
  "confidence": 0.0-1.0,
  "emotions": [{ "emotion": "joy", "score": 0.8 }],
  "summary": "Brief explanation"
}\`
  }, {
    role: 'user',
    content: \`Analyze: \${text}\`
  }]
});

const result = JSON.parse(response.content);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
