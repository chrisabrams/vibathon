import { useState, useRef } from 'react';
import { RotateCcw, Download, Upload } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface FilterSettings {
  brightness: number;
  contrast: number;
  saturation: number;
  blur: number;
  grayscale: number;
  sepia: number;
  hueRotate: number;
  invert: number;
}

const DEFAULT_FILTERS: FilterSettings = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
  invert: 0,
};

const PRESETS = [
  { name: 'None', filters: DEFAULT_FILTERS },
  { name: 'Vintage', filters: { ...DEFAULT_FILTERS, sepia: 50, contrast: 110, brightness: 90 } },
  { name: 'B&W', filters: { ...DEFAULT_FILTERS, grayscale: 100, contrast: 120 } },
  { name: 'Vibrant', filters: { ...DEFAULT_FILTERS, saturation: 150, contrast: 110 } },
  { name: 'Warm', filters: { ...DEFAULT_FILTERS, sepia: 20, brightness: 105, saturation: 110 } },
  { name: 'Cool', filters: { ...DEFAULT_FILTERS, hueRotate: 180, saturation: 80 } },
  { name: 'Dramatic', filters: { ...DEFAULT_FILTERS, contrast: 150, brightness: 90, saturation: 80 } },
  { name: 'Faded', filters: { ...DEFAULT_FILTERS, contrast: 80, brightness: 110, saturation: 70 } },
];

const SAMPLE_IMAGE = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80';

export function ImageFiltersExample() {
  const [image, setImage] = useState<string>(SAMPLE_IMAGE);
  const [filters, setFilters] = useState<FilterSettings>(DEFAULT_FILTERS);
  const [activePreset, setActivePreset] = useState('None');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const filterString = `
    brightness(${filters.brightness}%)
    contrast(${filters.contrast}%)
    saturate(${filters.saturation}%)
    blur(${filters.blur}px)
    grayscale(${filters.grayscale}%)
    sepia(${filters.sepia}%)
    hue-rotate(${filters.hueRotate}deg)
    invert(${filters.invert}%)
  `.trim();

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImage(event.target?.result as string);
      setFilters(DEFAULT_FILTERS);
      setActivePreset('None');
    };
    reader.readAsDataURL(file);
  };

  const handleFilterChange = (key: keyof FilterSettings, value: number) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setActivePreset('Custom');
  };

  const handlePresetSelect = (preset: (typeof PRESETS)[0]) => {
    setFilters(preset.filters);
    setActivePreset(preset.name);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setActivePreset('None');
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    const img = imageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    ctx.filter = filterString;
    ctx.drawImage(img, 0, 0);

    const link = document.createElement('a');
    link.download = `filtered-image-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const FilterSlider = ({
    label,
    filterKey,
    min,
    max,
    unit = '%',
  }: {
    label: string;
    filterKey: keyof FilterSettings;
    min: number;
    max: number;
    unit?: string;
  }) => (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono">
          {filters[filterKey]}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={filters[filterKey]}
        onChange={(e) => handleFilterChange(filterKey, parseInt(e.target.value))}
        className="w-full h-2 rounded-lg appearance-none cursor-pointer bg-muted"
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Image Filters</CardTitle>
          <CardDescription>
            Apply CSS filters to images with presets and custom controls
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Image Preview */}
          <div className="relative border rounded-md overflow-hidden bg-muted/30">
            <img
              ref={imageRef}
              src={image}
              alt="Preview"
              className="w-full max-h-80 object-contain"
              style={{ filter: filterString }}
              crossOrigin="anonymous"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <label>
                <Button variant="secondary" size="sm" asChild>
                  <span>
                    <Upload className="h-3 w-3 mr-1" />
                    Upload
                  </span>
                </Button>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Presets */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Presets</label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handlePresetSelect(preset)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                    activePreset === preset.name
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-2 gap-4">
            <FilterSlider label="Brightness" filterKey="brightness" min={0} max={200} />
            <FilterSlider label="Contrast" filterKey="contrast" min={0} max={200} />
            <FilterSlider label="Saturation" filterKey="saturation" min={0} max={200} />
            <FilterSlider label="Blur" filterKey="blur" min={0} max={20} unit="px" />
            <FilterSlider label="Grayscale" filterKey="grayscale" min={0} max={100} />
            <FilterSlider label="Sepia" filterKey="sepia" min={0} max={100} />
            <FilterSlider label="Hue Rotate" filterKey="hueRotate" min={0} max={360} unit="°" />
            <FilterSlider label="Invert" filterKey="invert" min={0} max={100} />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleReset} className="flex-1">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button onClick={handleDownload} className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>

          {/* Hidden canvas for download */}
          <canvas ref={canvasRef} className="hidden" />
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: CSS Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Apply CSS filter to an image
<img
  src={imageUrl}
  style={{
    filter: \`
      brightness(\${brightness}%)
      contrast(\${contrast}%)
      saturate(\${saturation}%)
      blur(\${blur}px)
      grayscale(\${grayscale}%)
      sepia(\${sepia}%)
      hue-rotate(\${hueRotate}deg)
    \`
  }}
/>

// Export filtered image using Canvas
const canvas = document.createElement('canvas');
const ctx = canvas.getContext('2d');
ctx.filter = filterString;
ctx.drawImage(img, 0, 0);
const dataUrl = canvas.toDataURL('image/png');`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
