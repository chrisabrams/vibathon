import { useState } from 'react';
import { Image as ImageIcon, Loader2, Sparkles, Download } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

export function ImageGenExample() {
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('google/gemini-3-pro-image-preview');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const modelsQuery = trpc.ai.listImageModels.useQuery();

  const generateMutation = trpc.ai.generateImage.useMutation({
    onSuccess: (data) => {
      console.log('Image generation response:', data);
      if (data.imageUrl) {
        setGeneratedImage(data.imageUrl);
        setError(null);
      } else {
        const debugInfo = data.rawMessage || data.rawContent || 'empty';
        setError('No image was generated. Check console for details.');
        console.error('Raw response:', debugInfo);
        setGeneratedImage(null);
      }
    },
    onError: (err) => {
      setError(err.message);
      setGeneratedImage(null);
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setError(null);
    generateMutation.mutate({ prompt: prompt.trim(), model: selectedModel });
  };

  const handleDownload = () => {
    if (!generatedImage) return;

    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = `generated-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const examplePrompts = [
    'A futuristic city with flying cars at sunset',
    'A cute robot reading a book in a cozy library',
    'Abstract art with vibrant colors and geometric shapes',
    'A serene Japanese garden with cherry blossoms',
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Image Generation</CardTitle>
          <CardDescription>
            Generate images using Gemini 3 Pro Image (Nano Banana) via OpenRouter
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Model Selection */}
          <div className="flex gap-2 items-center">
            <label className="text-sm text-muted-foreground">Model:</label>
            <select
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
              className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              {modelsQuery.data?.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name} ({model.provider})
                </option>
              ))}
            </select>
          </div>

          {/* Prompt Input */}
          <div className="space-y-2">
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to generate..."
              rows={3}
            />
            <div className="flex flex-wrap gap-2">
              {examplePrompts.map((example, i) => (
                <button
                  key={i}
                  onClick={() => setPrompt(example)}
                  className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
                >
                  {example.length > 40 ? example.slice(0, 40) + '...' : example}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !prompt.trim()}
            className="w-full"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Generate Image
              </>
            )}
          </Button>

          {/* Error Display */}
          {error && (
            <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Generated Image */}
          <div className="border rounded-md aspect-square bg-muted/30 flex items-center justify-center overflow-hidden">
            {generatedImage ? (
              <div className="relative w-full h-full group">
                <img
                  src={generatedImage}
                  alt="Generated"
                  className="w-full h-full object-contain"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Button variant="secondary" onClick={handleDownload}>
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            ) : generateMutation.isPending ? (
              <div className="text-center">
                <Loader2 className="h-12 w-12 mx-auto mb-2 animate-spin text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Creating your image...</p>
              </div>
            ) : (
              <div className="text-center text-muted-foreground">
                <ImageIcon className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Your generated image will appear here</p>
              </div>
            )}
          </div>

          {/* Model Info */}
          <p className="text-xs text-muted-foreground text-center">
            Powered by {selectedModel} via OpenRouter
          </p>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Image Generation API</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Generate image with Gemini 3 Pro Image (Nano Banana)
const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': \`Bearer \${process.env.OPENROUTER_API_KEY}\`,
  },
  body: JSON.stringify({
    model: 'google/gemini-3-pro-image-preview',
    messages: [
      { role: 'user', content: 'Generate an image: A sunset over mountains' }
    ],
  }),
});

const data = await response.json();
// Image returned as base64 or URL in response`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
