import { useState } from 'react';
import { Languages, Loader2, ArrowRightLeft, Copy, Check, Volume2 } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const LANGUAGES = [
  { code: 'auto', name: 'Auto-detect' },
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'it', name: 'Italian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'zh', name: 'Chinese' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ar', name: 'Arabic' },
  { code: 'hi', name: 'Hindi' },
  { code: 'ru', name: 'Russian' },
];

export function TranslatorExample() {
  const [sourceText, setSourceText] = useState('');
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('es');
  const [translation, setTranslation] = useState<string | null>(null);
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const translateMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      // Parse response - might contain detected language
      const content = data.content;

      // Check if response contains language detection
      const langMatch = content.match(/\[Detected: (\w+)\]/);
      if (langMatch) {
        setDetectedLang(langMatch[1]);
        setTranslation(content.replace(/\[Detected: \w+\]\s*/, ''));
      } else {
        setTranslation(content);
      }
    },
  });

  const handleTranslate = () => {
    if (!sourceText.trim()) return;

    const sourceLanguage = sourceLang === 'auto'
      ? 'the source language (detect it automatically and mention what you detected as [Detected: Language])'
      : LANGUAGES.find(l => l.code === sourceLang)?.name;

    const targetLanguage = LANGUAGES.find(l => l.code === targetLang)?.name;

    translateMutation.mutate({
      model: 'openai/gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator. Translate text accurately while preserving tone, style, and meaning. If asked to auto-detect, prefix your response with [Detected: LanguageName] then provide the translation.`,
        },
        {
          role: 'user',
          content: `Translate the following text from ${sourceLanguage} to ${targetLanguage}:\n\n${sourceText}`,
        },
      ],
    });
  };

  const handleSwapLanguages = () => {
    if (sourceLang === 'auto') return;
    const temp = sourceLang;
    setSourceLang(targetLang);
    setTargetLang(temp);
    if (translation) {
      setSourceText(translation);
      setTranslation(null);
    }
  };

  const handleCopy = () => {
    if (!translation) return;
    navigator.clipboard.writeText(translation);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = (text: string, lang: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    speechSynthesis.speak(utterance);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>AI Translator</CardTitle>
          <CardDescription>
            Translate text between languages with auto-detection support
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Language Selection */}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">From</label>
              <select
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="mt-5"
              onClick={handleSwapLanguages}
              disabled={sourceLang === 'auto'}
            >
              <ArrowRightLeft className="h-4 w-4" />
            </Button>

            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">To</label>
              <select
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {LANGUAGES.filter((l) => l.code !== 'auto').map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Translation Areas */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Source */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">
                  Source Text
                  {detectedLang && sourceLang === 'auto' && (
                    <span className="ml-2 text-xs text-muted-foreground">
                      (Detected: {detectedLang})
                    </span>
                  )}
                </label>
                {sourceText && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleSpeak(sourceText, sourceLang === 'auto' ? 'en' : sourceLang)}
                  >
                    <Volume2 className="h-3 w-3" />
                  </Button>
                )}
              </div>
              <Textarea
                value={sourceText}
                onChange={(e) => setSourceText(e.target.value)}
                placeholder="Enter text to translate..."
                rows={6}
              />
            </div>

            {/* Target */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium">Translation</label>
                {translation && (
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSpeak(translation, targetLang)}
                    >
                      <Volume2 className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleCopy}>
                      {copied ? (
                        <Check className="h-3 w-3 text-green-500" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                )}
              </div>
              <div className="min-h-[150px] p-3 rounded-md border bg-muted/30">
                {translateMutation.isPending ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : translation ? (
                  <p className="text-sm whitespace-pre-wrap">{translation}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Translation will appear here...
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Translate Button */}
          <Button
            onClick={handleTranslate}
            disabled={translateMutation.isPending || !sourceText.trim()}
            className="w-full"
          >
            {translateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Translating...
              </>
            ) : (
              <>
                <Languages className="h-4 w-4 mr-2" />
                Translate
              </>
            )}
          </Button>

          {/* Error Display */}
          {translateMutation.isError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{translateMutation.error.message}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Translation API</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Translate with auto-detection
const response = await openrouter.chat({
  model: 'openai/gpt-4o-mini',
  messages: [
    {
      role: 'system',
      content: 'You are a translator. Detect source language if needed.'
    },
    {
      role: 'user',
      content: \`Translate from \${sourceLang} to \${targetLang}: \${text}\`
    }
  ]
});

// Use Web Speech API for text-to-speech
const utterance = new SpeechSynthesisUtterance(text);
utterance.lang = languageCode; // e.g., 'es', 'fr', 'de'
speechSynthesis.speak(utterance);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
