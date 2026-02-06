import { createFileRoute } from '@tanstack/react-router';
import { useState, useEffect } from 'react';
import { Check, Copy, RotateCcw, Palette, Sparkles, Save, Loader2, Type } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import { Input } from '@/client/components/ui/input';
import { trpc } from '@/client/lib/trpc';

export const Route = createFileRoute('/customize')({
  component: CustomizePage,
});

interface FontOption {
  name: string;
  family: string;
  weights: number[];
  category: 'sans-serif' | 'serif' | 'monospace' | 'display';
}

const GOOGLE_FONTS: FontOption[] = [
  { name: 'System Default', family: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Inter', family: '"Inter"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Roboto', family: '"Roboto"', weights: [400, 500, 700], category: 'sans-serif' },
  { name: 'Open Sans', family: '"Open Sans"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Lato', family: '"Lato"', weights: [400, 700], category: 'sans-serif' },
  { name: 'Poppins', family: '"Poppins"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Montserrat', family: '"Montserrat"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Source Sans 3', family: '"Source Sans 3"', weights: [400, 600, 700], category: 'sans-serif' },
  { name: 'Nunito', family: '"Nunito"', weights: [400, 600, 700], category: 'sans-serif' },
  { name: 'Raleway', family: '"Raleway"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Work Sans', family: '"Work Sans"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'DM Sans', family: '"DM Sans"', weights: [400, 500, 700], category: 'sans-serif' },
  { name: 'Space Grotesk', family: '"Space Grotesk"', weights: [400, 500, 700], category: 'sans-serif' },
  { name: 'Plus Jakarta Sans', family: '"Plus Jakarta Sans"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Outfit', family: '"Outfit"', weights: [400, 500, 600, 700], category: 'sans-serif' },
  { name: 'Playfair Display', family: '"Playfair Display"', weights: [400, 500, 600, 700], category: 'serif' },
  { name: 'Merriweather', family: '"Merriweather"', weights: [400, 700], category: 'serif' },
  { name: 'Lora', family: '"Lora"', weights: [400, 500, 600, 700], category: 'serif' },
  { name: 'Libre Baskerville', family: '"Libre Baskerville"', weights: [400, 700], category: 'serif' },
  { name: 'JetBrains Mono', family: '"JetBrains Mono"', weights: [400, 500, 700], category: 'monospace' },
  { name: 'Fira Code', family: '"Fira Code"', weights: [400, 500, 700], category: 'monospace' },
  { name: 'Space Mono', family: '"Space Mono"', weights: [400, 700], category: 'monospace' },
];

interface ThemeConfig {
  name: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  accent: string;
  accentForeground: string;
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  muted: string;
  mutedForeground: string;
  border: string;
  radius: number;
  fontFamily: string;
  fontName: string;
}

const STORAGE_KEY = 'vibathon-theme';

// Track loaded fonts to avoid duplicate loading
const loadedFonts = new Set<string>();

function loadGoogleFont(fontName: string, weights: number[]) {
  if (fontName === 'System Default' || loadedFonts.has(fontName)) return;

  loadedFonts.add(fontName);
  const weightsStr = weights.join(';');
  const fontUrl = `https://fonts.googleapis.com/css2?family=${fontName.replace(/ /g, '+')}:wght@${weightsStr}&display=swap`;

  const link = document.createElement('link');
  link.href = fontUrl;
  link.rel = 'stylesheet';
  document.head.appendChild(link);
}

const DEFAULT_FONT = GOOGLE_FONTS[0];

const PRESET_THEMES: ThemeConfig[] = [
  {
    name: 'Default',
    primary: '#18181b',
    primaryForeground: '#fafafa',
    secondary: '#f4f4f5',
    secondaryForeground: '#18181b',
    accent: '#f4f4f5',
    accentForeground: '#18181b',
    background: '#ffffff',
    foreground: '#09090b',
    card: '#ffffff',
    cardForeground: '#09090b',
    muted: '#f4f4f5',
    mutedForeground: '#71717a',
    border: '#e4e4e7',
    radius: 0.5,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Ocean',
    primary: '#0ea5e9',
    primaryForeground: '#ffffff',
    secondary: '#e0f2fe',
    secondaryForeground: '#0c4a6e',
    accent: '#06b6d4',
    accentForeground: '#ffffff',
    background: '#f0f9ff',
    foreground: '#0c4a6e',
    card: '#ffffff',
    cardForeground: '#0c4a6e',
    muted: '#e0f2fe',
    mutedForeground: '#0369a1',
    border: '#bae6fd',
    radius: 0.75,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Forest',
    primary: '#16a34a',
    primaryForeground: '#ffffff',
    secondary: '#dcfce7',
    secondaryForeground: '#14532d',
    accent: '#22c55e',
    accentForeground: '#ffffff',
    background: '#f0fdf4',
    foreground: '#14532d',
    card: '#ffffff',
    cardForeground: '#14532d',
    muted: '#dcfce7',
    mutedForeground: '#15803d',
    border: '#bbf7d0',
    radius: 0.5,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Sunset',
    primary: '#f97316',
    primaryForeground: '#ffffff',
    secondary: '#ffedd5',
    secondaryForeground: '#7c2d12',
    accent: '#fb923c',
    accentForeground: '#ffffff',
    background: '#fffbeb',
    foreground: '#78350f',
    card: '#ffffff',
    cardForeground: '#78350f',
    muted: '#fef3c7',
    mutedForeground: '#b45309',
    border: '#fed7aa',
    radius: 1,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Berry',
    primary: '#a855f7',
    primaryForeground: '#ffffff',
    secondary: '#f3e8ff',
    secondaryForeground: '#581c87',
    accent: '#c084fc',
    accentForeground: '#ffffff',
    background: '#faf5ff',
    foreground: '#581c87',
    card: '#ffffff',
    cardForeground: '#581c87',
    muted: '#f3e8ff',
    mutedForeground: '#7e22ce',
    border: '#e9d5ff',
    radius: 1.5,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Rose',
    primary: '#e11d48',
    primaryForeground: '#ffffff',
    secondary: '#ffe4e6',
    secondaryForeground: '#881337',
    accent: '#fb7185',
    accentForeground: '#ffffff',
    background: '#fff1f2',
    foreground: '#881337',
    card: '#ffffff',
    cardForeground: '#881337',
    muted: '#ffe4e6',
    mutedForeground: '#be123c',
    border: '#fecdd3',
    radius: 0.75,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Midnight',
    primary: '#6366f1',
    primaryForeground: '#ffffff',
    secondary: '#1e1b4b',
    secondaryForeground: '#e0e7ff',
    accent: '#818cf8',
    accentForeground: '#ffffff',
    background: '#0f0d1a',
    foreground: '#e0e7ff',
    card: '#1e1b4b',
    cardForeground: '#e0e7ff',
    muted: '#312e81',
    mutedForeground: '#a5b4fc',
    border: '#3730a3',
    radius: 0.5,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
  {
    name: 'Cyber',
    primary: '#22d3ee',
    primaryForeground: '#000000',
    secondary: '#164e63',
    secondaryForeground: '#ecfeff',
    accent: '#f0abfc',
    accentForeground: '#000000',
    background: '#0a0a0a',
    foreground: '#ecfeff',
    card: '#171717',
    cardForeground: '#ecfeff',
    muted: '#262626',
    mutedForeground: '#a3e635',
    border: '#404040',
    radius: 0,
    fontFamily: DEFAULT_FONT.family,
    fontName: DEFAULT_FONT.name,
  },
];

function hexToHSL(hex: string): { h: number; s: number; l: number } {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        h = ((b - r) / d + 2) / 6;
        break;
      case b:
        h = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToString(hsl: { h: number; s: number; l: number }): string {
  return `${hsl.h} ${hsl.s}% ${hsl.l}%`;
}

function generateCSSVarsObject(theme: ThemeConfig): Record<string, string> {
  const vars: Record<string, string> = {
    '--primary': hslToString(hexToHSL(theme.primary)),
    '--primary-foreground': hslToString(hexToHSL(theme.primaryForeground)),
    '--secondary': hslToString(hexToHSL(theme.secondary)),
    '--secondary-foreground': hslToString(hexToHSL(theme.secondaryForeground)),
    '--accent': hslToString(hexToHSL(theme.accent)),
    '--accent-foreground': hslToString(hexToHSL(theme.accentForeground)),
    '--background': hslToString(hexToHSL(theme.background)),
    '--foreground': hslToString(hexToHSL(theme.foreground)),
    '--card': hslToString(hexToHSL(theme.card)),
    '--card-foreground': hslToString(hexToHSL(theme.cardForeground)),
    '--muted': hslToString(hexToHSL(theme.muted)),
    '--muted-foreground': hslToString(hexToHSL(theme.mutedForeground)),
    '--border': hslToString(hexToHSL(theme.border)),
    '--input': hslToString(hexToHSL(theme.border)),
    '--ring': hslToString(hexToHSL(theme.primary)),
    '--radius': `${theme.radius}rem`,
  };

  // Add font-family if not system default
  if (theme.fontFamily && theme.fontName !== 'System Default') {
    vars['--font-sans'] = `${theme.fontFamily}, system-ui, sans-serif`;
  }

  return vars;
}

function generateCSSString(theme: ThemeConfig): string {
  const vars = generateCSSVarsObject(theme);
  return Object.entries(vars)
    .map(([key, value]) => `  ${key}: ${value};`)
    .join('\n');
}

function generateFullCSS(theme: ThemeConfig): string {
  return `:root {\n${generateCSSString(theme)}\n}`;
}

function applyThemeToDOM(theme: ThemeConfig) {
  // Load the Google Font if needed
  const fontOption = GOOGLE_FONTS.find(f => f.name === theme.fontName);
  if (fontOption && fontOption.name !== 'System Default') {
    loadGoogleFont(fontOption.name, fontOption.weights);
  }

  const root = document.documentElement;
  const vars = generateCSSVarsObject(theme);
  Object.entries(vars).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  // Apply font to body
  if (theme.fontName === 'System Default') {
    document.body.style.fontFamily = '';
    root.style.removeProperty('--font-sans');
  } else {
    document.body.style.fontFamily = `${theme.fontFamily}, system-ui, sans-serif`;
  }
}

function saveThemeToStorage(theme: ThemeConfig) {
  const cssVars = generateCSSVarsObject(theme);
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ theme, cssVars }));
}

function loadThemeFromStorage(): ThemeConfig | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const { theme } = JSON.parse(saved);
      return theme;
    }
  } catch {
    // Invalid data
  }
  return null;
}

function clearThemeFromStorage() {
  localStorage.removeItem(STORAGE_KEY);
}

function ColorPicker({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <div
        className="w-10 h-10 rounded-md border shadow-sm cursor-pointer relative overflow-hidden"
        style={{ backgroundColor: value }}
      >
        <input
          type="color"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
        />
      </div>
      <div className="flex-1">
        <label className="text-sm font-medium">{label}</label>
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="h-7 text-xs font-mono mt-1"
        />
      </div>
    </div>
  );
}

function CustomizePage() {
  const [theme, setTheme] = useState<ThemeConfig>(PRESET_THEMES[0]);
  const [copied, setCopied] = useState(false);
  const [applied, setApplied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const saveMutation = trpc.theme.save.useMutation({
    onSuccess: () => {
      setSaved(true);
      setHasUnsavedChanges(false);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  const resetMutation = trpc.theme.reset.useMutation({
    onSuccess: () => {
      clearThemeFromStorage();
      // Clear inline styles
      const root = document.documentElement;
      const vars = generateCSSVarsObject(PRESET_THEMES[0]);
      Object.keys(vars).forEach((key) => {
        root.style.removeProperty(key);
      });
      // Reset font
      document.body.style.fontFamily = '';
      setTheme(PRESET_THEMES[0]);
      setHasUnsavedChanges(false);
    },
  });

  // Load saved theme on mount
  useEffect(() => {
    const savedTheme = loadThemeFromStorage();
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  const updateTheme = (key: keyof ThemeConfig, value: string | number) => {
    setTheme({ ...theme, [key]: value, name: 'Custom' });
    setHasUnsavedChanges(true);
  };

  const applyTheme = () => {
    applyThemeToDOM(theme);
    saveThemeToStorage(theme);
    setApplied(true);
    setTimeout(() => setApplied(false), 2000);
  };

  const saveToProject = () => {
    const css = generateCSSString(theme);
    saveMutation.mutate({
      name: theme.name,
      css,
      fontName: theme.fontName,
      fontFamily: theme.fontFamily,
    });
  };

  const resetTheme = () => {
    resetMutation.mutate();
  };

  const copyCSS = async () => {
    await navigator.clipboard.writeText(generateFullCSS(theme));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const randomizeTheme = () => {
    const baseHue = Math.floor(Math.random() * 360);

    const hslToHex = (h: number, s: number, l: number) => {
      s /= 100;
      l /= 100;
      const a = s * Math.min(l, 1 - l);
      const f = (n: number) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color).toString(16).padStart(2, '0');
      };
      return `#${f(0)}${f(8)}${f(4)}`;
    };

    const newTheme: ThemeConfig = {
      name: 'Random',
      primary: hslToHex(baseHue, 70, 50),
      primaryForeground: '#ffffff',
      secondary: hslToHex(baseHue, 30, 95),
      secondaryForeground: hslToHex(baseHue, 70, 20),
      accent: hslToHex((baseHue + 30) % 360, 60, 55),
      accentForeground: '#ffffff',
      background: hslToHex(baseHue, 20, 98),
      foreground: hslToHex(baseHue, 70, 15),
      card: '#ffffff',
      cardForeground: hslToHex(baseHue, 70, 15),
      muted: hslToHex(baseHue, 25, 92),
      mutedForeground: hslToHex(baseHue, 40, 45),
      border: hslToHex(baseHue, 20, 85),
      radius: Math.round(Math.random() * 15) / 10,
      fontFamily: theme.fontFamily,
      fontName: theme.fontName,
    };

    setTheme(newTheme);
    setHasUnsavedChanges(true);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Palette className="h-8 w-8" />
          Theme Customizer
        </h1>
        <p className="text-muted-foreground mt-2">
          Create a unique look for your project. Pick a preset or customize every color.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr,400px] gap-8">
        {/* Left: Preview */}
        <div className="space-y-6">
          {/* Live Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Live Preview</CardTitle>
              <CardDescription>See how your theme looks on real components</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className="p-6 rounded-lg border-2"
                style={{
                  backgroundColor: theme.background,
                  color: theme.foreground,
                  borderColor: theme.border,
                  borderRadius: `${theme.radius}rem`,
                }}
              >
                {/* Sample Card */}
                <div
                  className="p-4 rounded-lg border mb-4"
                  style={{
                    backgroundColor: theme.card,
                    color: theme.cardForeground,
                    borderColor: theme.border,
                    borderRadius: `${theme.radius}rem`,
                  }}
                >
                  <h3 className="font-semibold text-lg">Sample Card</h3>
                  <p style={{ color: theme.mutedForeground }} className="text-sm mt-1">
                    This is how cards will look in your app.
                  </p>
                </div>

                {/* Buttons */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <button
                    className="px-4 py-2 font-medium text-sm"
                    style={{
                      backgroundColor: theme.primary,
                      color: theme.primaryForeground,
                      borderRadius: `${theme.radius}rem`,
                    }}
                  >
                    Primary Button
                  </button>
                  <button
                    className="px-4 py-2 font-medium text-sm"
                    style={{
                      backgroundColor: theme.secondary,
                      color: theme.secondaryForeground,
                      borderRadius: `${theme.radius}rem`,
                    }}
                  >
                    Secondary
                  </button>
                  <button
                    className="px-4 py-2 font-medium text-sm border"
                    style={{
                      backgroundColor: 'transparent',
                      color: theme.foreground,
                      borderColor: theme.border,
                      borderRadius: `${theme.radius}rem`,
                    }}
                  >
                    Outline
                  </button>
                </div>

                {/* Input */}
                <input
                  type="text"
                  placeholder="Sample input field..."
                  className="w-full px-3 py-2 text-sm border"
                  style={{
                    backgroundColor: theme.background,
                    color: theme.foreground,
                    borderColor: theme.border,
                    borderRadius: `${theme.radius}rem`,
                  }}
                />

                {/* Badges */}
                <div className="flex gap-2 mt-4">
                  <span
                    className="px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: theme.primary,
                      color: theme.primaryForeground,
                      borderRadius: `${theme.radius}rem`,
                    }}
                  >
                    Badge
                  </span>
                  <span
                    className="px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: theme.accent,
                      color: theme.accentForeground,
                      borderRadius: `${theme.radius}rem`,
                    }}
                  >
                    Accent
                  </span>
                  <span
                    className="px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: theme.muted,
                      color: theme.mutedForeground,
                      borderRadius: `${theme.radius}rem`,
                    }}
                  >
                    Muted
                  </span>
                </div>

                {/* Alert */}
                <div
                  className="mt-4 p-3 border"
                  style={{
                    backgroundColor: theme.muted,
                    borderColor: theme.border,
                    borderRadius: `${theme.radius}rem`,
                  }}
                >
                  <p className="text-sm font-medium">Notification</p>
                  <p className="text-sm" style={{ color: theme.mutedForeground }}>
                    This is how alerts and notifications will appear.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CSS Output */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>CSS Variables</span>
                <Button variant="outline" size="sm" onClick={copyCSS}>
                  {copied ? <Check className="h-4 w-4 mr-1 text-green-500" /> : <Copy className="h-4 w-4 mr-1" />}
                  {copied ? 'Copied!' : 'Copy CSS'}
                </Button>
              </CardTitle>
              <CardDescription>
                Auto-saved to <code className="bg-muted px-1 rounded">src/client/theme.css</code> when you save
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg text-xs overflow-x-auto">
                {generateFullCSS(theme)}
              </pre>
            </CardContent>
          </Card>
        </div>

        {/* Right: Controls */}
        <div className="space-y-6">
          {/* Presets */}
          <Card>
            <CardHeader>
              <CardTitle>Presets</CardTitle>
              <CardDescription>Start with a pre-built theme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_THEMES.map((preset) => (
                  <button
                    key={preset.name}
                    onClick={() => {
                      setTheme(preset);
                      setHasUnsavedChanges(true);
                    }}
                    className={`p-2 rounded-lg border-2 transition-all ${
                      theme.name === preset.name ? 'border-primary ring-2 ring-primary/20' : 'border-transparent hover:border-muted'
                    }`}
                    title={preset.name}
                  >
                    <div className="flex gap-0.5 mb-1">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.primary }} />
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.accent }} />
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: preset.secondary }} />
                    </div>
                    <p className="text-xs truncate">{preset.name}</p>
                  </button>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-3" onClick={randomizeTheme}>
                <Sparkles className="h-4 w-4 mr-2" />
                Randomize
              </Button>
            </CardContent>
          </Card>

          {/* Color Pickers */}
          <Card>
            <CardHeader>
              <CardTitle>Colors</CardTitle>
              <CardDescription>Fine-tune each color</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ColorPicker label="Primary" value={theme.primary} onChange={(v) => updateTheme('primary', v)} />
              <ColorPicker label="Primary Foreground" value={theme.primaryForeground} onChange={(v) => updateTheme('primaryForeground', v)} />
              <ColorPicker label="Secondary" value={theme.secondary} onChange={(v) => updateTheme('secondary', v)} />
              <ColorPicker label="Accent" value={theme.accent} onChange={(v) => updateTheme('accent', v)} />
              <ColorPicker label="Background" value={theme.background} onChange={(v) => updateTheme('background', v)} />
              <ColorPicker label="Foreground" value={theme.foreground} onChange={(v) => updateTheme('foreground', v)} />
              <ColorPicker label="Muted" value={theme.muted} onChange={(v) => updateTheme('muted', v)} />
              <ColorPicker label="Border" value={theme.border} onChange={(v) => updateTheme('border', v)} />
            </CardContent>
          </Card>

          {/* Font Family */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="h-4 w-4" />
                Font Family
              </CardTitle>
              <CardDescription>Choose a Google Font for your project</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Current Font Preview */}
              <div
                className="p-3 border rounded-lg text-center"
                style={{ fontFamily: `${theme.fontFamily}, system-ui, sans-serif` }}
              >
                <p className="text-lg font-semibold">{theme.fontName}</p>
                <p className="text-sm text-muted-foreground">The quick brown fox jumps over the lazy dog</p>
              </div>

              {/* Font Categories */}
              {(['sans-serif', 'serif', 'monospace'] as const).map((category) => (
                <div key={category} className="space-y-2">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {category}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {GOOGLE_FONTS.filter((f) => f.category === category).map((font) => (
                      <button
                        key={font.name}
                        onClick={() => {
                          // Load the font first
                          if (font.name !== 'System Default') {
                            loadGoogleFont(font.name, font.weights);
                          }
                          setTheme({
                            ...theme,
                            fontFamily: font.family,
                            fontName: font.name,
                            name: 'Custom',
                          });
                          setHasUnsavedChanges(true);
                        }}
                        className={`p-2 text-left text-sm rounded border transition-all ${
                          theme.fontName === font.name
                            ? 'border-primary bg-primary/10'
                            : 'border-transparent hover:border-muted hover:bg-muted/50'
                        }`}
                        style={{ fontFamily: font.name === 'System Default' ? 'system-ui' : `${font.family}, system-ui` }}
                      >
                        {font.name}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Border Radius */}
          <Card>
            <CardHeader>
              <CardTitle>Border Radius</CardTitle>
              <CardDescription>Adjust corner roundness</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.1"
                  value={theme.radius}
                  onChange={(e) => updateTheme('radius', parseFloat(e.target.value))}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Sharp (0)</span>
                  <span className="font-medium">{theme.radius}rem</span>
                  <span>Round (2)</span>
                </div>
                <div className="flex gap-2 justify-center mt-2">
                  {[0, 0.5, 0.75, 1, 1.5, 2].map((r) => (
                    <button
                      key={r}
                      onClick={() => updateTheme('radius', r)}
                      className={`w-8 h-8 border-2 transition-all ${
                        theme.radius === r ? 'border-primary bg-primary/10' : 'border-muted hover:border-muted-foreground'
                      }`}
                      style={{ borderRadius: `${r * 4}px` }}
                    />
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <Button className="flex-1" onClick={applyTheme}>
                {applied ? <Check className="h-4 w-4 mr-2" /> : <Palette className="h-4 w-4 mr-2" />}
                {applied ? 'Applied!' : 'Apply Theme'}
              </Button>
              <Button
                variant="outline"
                onClick={resetTheme}
                disabled={resetMutation.isPending}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>

            <Button
              className="w-full"
              variant={hasUnsavedChanges ? 'default' : 'outline'}
              onClick={saveToProject}
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : saved ? (
                <Check className="h-4 w-4 mr-2 text-green-500" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {saveMutation.isPending ? 'Saving...' : saved ? 'Saved to Project!' : 'Save to Project'}
            </Button>
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <p><strong>Apply Theme</strong> - Preview now & persist in browser</p>
            <p><strong>Save to Project</strong> - Write to theme.css file (commit to keep)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
