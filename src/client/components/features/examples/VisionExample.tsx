import { useState, useRef } from 'react';
import { Eye, Loader2, X, Image as ImageIcon } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const ANALYSIS_PROMPTS = [
  { label: 'Describe', prompt: 'Describe this image in detail.' },
  { label: 'Objects', prompt: 'List all objects visible in this image.' },
  { label: 'Text/OCR', prompt: 'Extract and list any text visible in this image.' },
  { label: 'Colors', prompt: 'Analyze the color palette and mood of this image.' },
  { label: 'Accessibility', prompt: 'Write an accessibility description (alt text) for this image.' },
];

export function VisionExample() {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('Describe this image in detail.');
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const analyzeMutation = trpc.ai.analyzeImage.useMutation({
    onSuccess: (data) => {
      setAnalysis(data.content);
      setError(null);
    },
    onError: (err) => {
      setError(err.message);
      setAnalysis(null);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target?.result as string);
      setAnalysis(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = () => {
    if (!image || !prompt.trim()) return;
    setError(null);
    analyzeMutation.mutate({
      imageUrl: image,
      prompt: prompt.trim(),
    });
  };

  const handleClear = () => {
    setImage(null);
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setAnalysis(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Vision Analysis</CardTitle>
          <CardDescription>
            Analyze images using AI vision models via OpenRouter
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Image Upload Area */}
          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className={`border-2 border-dashed rounded-md transition-colors ${
              image ? 'border-primary/50' : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
          >
            {image ? (
              <div className="relative">
                <img
                  src={image}
                  alt="Upload preview"
                  className="w-full max-h-64 object-contain rounded-md"
                />
                <Button
                  variant="destructive"
                  size="icon"
                  className="absolute top-2 right-2"
                  onClick={handleClear}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center h-48 cursor-pointer">
                <ImageIcon className="h-12 w-12 text-muted-foreground/50 mb-2" />
                <p className="text-sm text-muted-foreground">
                  Drop an image here or click to upload
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Quick Analysis</label>
            <div className="flex flex-wrap gap-2">
              {ANALYSIS_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  onClick={() => setPrompt(item.prompt)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                    prompt === item.prompt
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Prompt */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Analysis Prompt</label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="What would you like to know about this image?"
              rows={2}
            />
          </div>

          {/* Analyze Button */}
          <Button
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending || !image || !prompt.trim()}
            className="w-full"
          >
            {analyzeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Analyze Image
              </>
            )}
          </Button>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Analysis Result */}
          {analysis && (
            <div className="p-4 bg-muted/30 rounded-md">
              <h4 className="text-sm font-medium mb-2">Analysis Result</h4>
              <div className="text-sm text-muted-foreground whitespace-pre-wrap">
                {analysis}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Vision API</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Send image to vision model for analysis
const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': \`Bearer \${OPENROUTER_API_KEY}\`,
  },
  body: JSON.stringify({
    model: 'openai/gpt-4o-mini', // or 'google/gemini-2.0-flash-001'
    messages: [{
      role: 'user',
      content: [
        { type: 'text', text: 'Describe this image' },
        { type: 'image_url', image_url: { url: base64Image } }
      ]
    }]
  })
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
