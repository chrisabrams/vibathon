import { useState } from 'react';
import { Share2, Twitter, Facebook, Linkedin, Link, Mail, MessageCircle, Check, Copy } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface ShareConfig {
  url: string;
  title: string;
  description: string;
}

const SHARE_PLATFORMS = [
  {
    name: 'Twitter',
    icon: Twitter,
    color: 'bg-[#1DA1F2] hover:bg-[#1a8cd8]',
    getUrl: (config: ShareConfig) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(config.url)}&text=${encodeURIComponent(config.title)}`,
  },
  {
    name: 'Facebook',
    icon: Facebook,
    color: 'bg-[#4267B2] hover:bg-[#365899]',
    getUrl: (config: ShareConfig) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(config.url)}`,
  },
  {
    name: 'LinkedIn',
    icon: Linkedin,
    color: 'bg-[#0077B5] hover:bg-[#006097]',
    getUrl: (config: ShareConfig) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(config.url)}`,
  },
  {
    name: 'WhatsApp',
    icon: MessageCircle,
    color: 'bg-[#25D366] hover:bg-[#1da851]',
    getUrl: (config: ShareConfig) =>
      `https://wa.me/?text=${encodeURIComponent(`${config.title} ${config.url}`)}`,
  },
  {
    name: 'Email',
    icon: Mail,
    color: 'bg-gray-600 hover:bg-gray-700',
    getUrl: (config: ShareConfig) =>
      `mailto:?subject=${encodeURIComponent(config.title)}&body=${encodeURIComponent(`${config.description}\n\n${config.url}`)}`,
  },
];

export function ShareButtonsExample() {
  const [config, setConfig] = useState<ShareConfig>({
    url: 'https://example.com/awesome-article',
    title: 'Check out this awesome article!',
    description: 'I found this really helpful and wanted to share it with you.',
  });
  const [copied, setCopied] = useState(false);
  const [shareCount, setShareCount] = useState<Record<string, number>>({
    Twitter: 42,
    Facebook: 128,
    LinkedIn: 37,
    WhatsApp: 89,
    Email: 15,
  });

  const handleShare = (platform: typeof SHARE_PLATFORMS[0]) => {
    window.open(platform.getUrl(config), '_blank', 'width=600,height=400');
    setShareCount((prev) => ({
      ...prev,
      [platform.name]: (prev[platform.name] || 0) + 1,
    }));
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(config.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: config.title,
          text: config.description,
          url: config.url,
        });
      } catch (err) {
        // User cancelled or error
      }
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Share Buttons</CardTitle>
          <CardDescription>
            Social sharing buttons with native Web Share API support
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Share URL Configuration */}
          <div className="space-y-3">
            <label className="text-sm font-medium">URL to Share</label>
            <Input
              value={config.url}
              onChange={(e) => setConfig({ ...config, url: e.target.value })}
              placeholder="https://..."
            />
            <Input
              value={config.title}
              onChange={(e) => setConfig({ ...config, title: e.target.value })}
              placeholder="Title"
            />
          </div>

          {/* Native Share Button */}
          {'share' in navigator && (
            <Button onClick={handleNativeShare} className="w-full">
              <Share2 className="h-4 w-4 mr-2" />
              Share (Native)
            </Button>
          )}

          {/* Social Share Buttons - Grid */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Share to Social Media</h4>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {SHARE_PLATFORMS.map((platform) => (
                <Button
                  key={platform.name}
                  className={`${platform.color} text-white`}
                  onClick={() => handleShare(platform)}
                >
                  <platform.icon className="h-4 w-4 mr-2" />
                  {platform.name}
                </Button>
              ))}
            </div>
          </div>

          {/* Icon-only Buttons */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Compact Style</h4>
            <div className="flex gap-2">
              {SHARE_PLATFORMS.map((platform) => (
                <Button
                  key={platform.name}
                  size="icon"
                  className={`${platform.color} text-white`}
                  onClick={() => handleShare(platform)}
                >
                  <platform.icon className="h-4 w-4" />
                </Button>
              ))}
              <Button
                size="icon"
                variant="outline"
                onClick={copyLink}
              >
                {copied ? <Check className="h-4 w-4 text-green-500" /> : <Link className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Share with Counts */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">With Share Counts</h4>
            <div className="flex flex-wrap gap-2">
              {SHARE_PLATFORMS.map((platform) => (
                <Button
                  key={platform.name}
                  variant="outline"
                  className="gap-2"
                  onClick={() => handleShare(platform)}
                >
                  <platform.icon className="h-4 w-4" />
                  <span className="text-muted-foreground">{shareCount[platform.name]}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Copy Link with Input */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Copy Link</h4>
            <div className="flex gap-2">
              <Input value={config.url} readOnly className="flex-1" />
              <Button variant="outline" onClick={copyLink}>
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2 text-green-500" />
                    Copied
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
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Social Share Buttons</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Native Web Share API (mobile-friendly)
const handleNativeShare = async () => {
  if (navigator.share) {
    await navigator.share({
      title: 'My Article',
      text: 'Check this out!',
      url: window.location.href,
    });
  }
};

// Social share URLs
const shareUrls = {
  twitter: (url, text) =>
    \`https://twitter.com/intent/tweet?url=\${encodeURIComponent(url)}&text=\${encodeURIComponent(text)}\`,
  facebook: (url) =>
    \`https://www.facebook.com/sharer/sharer.php?u=\${encodeURIComponent(url)}\`,
  linkedin: (url) =>
    \`https://www.linkedin.com/sharing/share-offsite/?url=\${encodeURIComponent(url)}\`,
  whatsapp: (url, text) =>
    \`https://wa.me/?text=\${encodeURIComponent(text + ' ' + url)}\`,
};

// Open share popup
const openShareWindow = (url) => {
  window.open(url, '_blank', 'width=600,height=400');
};`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
