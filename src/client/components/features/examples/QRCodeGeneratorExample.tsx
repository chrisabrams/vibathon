import { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import { Download, Link, Mail, Phone, Wifi, RefreshCw } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

type QRType = 'url' | 'text' | 'email' | 'phone' | 'wifi';

interface QRPreset {
  type: QRType;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  placeholder: string;
  prefix?: string;
}

const presets: QRPreset[] = [
  { type: 'url', icon: Link, label: 'URL', placeholder: 'https://example.com' },
  { type: 'text', icon: RefreshCw, label: 'Text', placeholder: 'Any text content' },
  { type: 'email', icon: Mail, label: 'Email', placeholder: 'hello@example.com', prefix: 'mailto:' },
  { type: 'phone', icon: Phone, label: 'Phone', placeholder: '+1234567890', prefix: 'tel:' },
  { type: 'wifi', icon: Wifi, label: 'WiFi', placeholder: 'NetworkName' },
];

export function QRCodeGeneratorExample() {
  const [content, setContent] = useState('https://example.com');
  const [qrType, setQrType] = useState<QRType>('url');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const generateQRContent = () => {
    const preset = presets.find((p) => p.type === qrType);

    if (qrType === 'wifi') {
      return `WIFI:T:${wifiEncryption};S:${content};P:${wifiPassword};;`;
    }

    if (preset?.prefix) {
      return `${preset.prefix}${content}`;
    }

    return content;
  };

  useEffect(() => {
    const generateQR = async () => {
      if (!content.trim()) {
        setQrDataUrl('');
        return;
      }

      try {
        const qrContent = generateQRContent();
        const dataUrl = await QRCode.toDataURL(qrContent, {
          width: 256,
          margin: 2,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        });
        setQrDataUrl(dataUrl);
      } catch (err) {
        console.error('QR generation error:', err);
      }
    };

    generateQR();
  }, [content, qrType, wifiPassword, wifiEncryption, fgColor, bgColor]);

  const downloadQR = () => {
    if (!qrDataUrl) return;

    const link = document.createElement('a');
    link.download = `qrcode-${qrType}.png`;
    link.href = qrDataUrl;
    link.click();
  };

  const currentPreset = presets.find((p) => p.type === qrType);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>QR Code Generator</CardTitle>
          <CardDescription>
            Generate QR codes for URLs, text, email, phone, and WiFi
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Input Section */}
            <div className="space-y-4">
              {/* Type Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">QR Type</label>
                <div className="flex flex-wrap gap-2">
                  {presets.map((preset) => (
                    <button
                      key={preset.type}
                      onClick={() => {
                        setQrType(preset.type);
                        setContent('');
                      }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm transition-colors ${
                        qrType === preset.type
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted hover:bg-muted/80'
                      }`}
                    >
                      <preset.icon className="h-4 w-4" />
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Content Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium">
                  {currentPreset?.label || 'Content'}
                </label>
                <Input
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder={currentPreset?.placeholder}
                />
              </div>

              {/* WiFi-specific fields */}
              {qrType === 'wifi' && (
                <>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Password</label>
                    <Input
                      type="password"
                      value={wifiPassword}
                      onChange={(e) => setWifiPassword(e.target.value)}
                      placeholder="WiFi password"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Encryption</label>
                    <select
                      value={wifiEncryption}
                      onChange={(e) => setWifiEncryption(e.target.value as typeof wifiEncryption)}
                      className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                    >
                      <option value="WPA">WPA/WPA2</option>
                      <option value="WEP">WEP</option>
                      <option value="nopass">No Password</option>
                    </select>
                  </div>
                </>
              )}

              {/* Color Options */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Foreground</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="w-10 h-9 rounded border cursor-pointer"
                    />
                    <Input
                      value={fgColor}
                      onChange={(e) => setFgColor(e.target.value)}
                      className="flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Background</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="w-10 h-9 rounded border cursor-pointer"
                    />
                    <Input
                      value={bgColor}
                      onChange={(e) => setBgColor(e.target.value)}
                      className="flex-1 font-mono text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code Preview */}
            <div className="flex flex-col items-center justify-center p-6 border rounded-md bg-muted/30">
              {qrDataUrl ? (
                <>
                  <img
                    src={qrDataUrl}
                    alt="Generated QR Code"
                    className="w-48 h-48 rounded-md"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                  <Button onClick={downloadQR} className="mt-4">
                    <Download className="h-4 w-4 mr-2" />
                    Download PNG
                  </Button>
                </>
              ) : (
                <div className="text-center text-muted-foreground">
                  <div className="w-48 h-48 border-2 border-dashed rounded-md flex items-center justify-center mb-4">
                    <p className="text-sm">Enter content to generate QR</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Examples */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Quick examples</label>
            <div className="flex flex-wrap gap-2">
              {[
                { label: 'Website', value: 'https://github.com', type: 'url' as QRType },
                { label: 'Email', value: 'contact@example.com', type: 'email' as QRType },
                { label: 'Phone', value: '+15551234567', type: 'phone' as QRType },
              ].map((example) => (
                <button
                  key={example.label}
                  onClick={() => {
                    setQrType(example.type);
                    setContent(example.value);
                  }}
                  className="text-xs px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: QR Code Generation</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import QRCode from 'qrcode';

// Generate QR code as data URL
const generateQR = async (text: string) => {
  const dataUrl = await QRCode.toDataURL(text, {
    width: 256,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#ffffff',
    },
  });
  return dataUrl;
};

// WiFi QR format
const wifiQR = \`WIFI:T:WPA;S:\${networkName};P:\${password};;\`;

// Email QR format
const emailQR = \`mailto:\${email}\`;

// Phone QR format
const phoneQR = \`tel:\${phone}\`;

// Download QR as image
const downloadQR = (dataUrl: string) => {
  const link = document.createElement('a');
  link.download = 'qrcode.png';
  link.href = dataUrl;
  link.click();
};`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
