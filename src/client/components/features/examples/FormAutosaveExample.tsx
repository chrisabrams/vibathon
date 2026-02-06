import { useState, useEffect, useCallback } from 'react';
import { Save, Loader2, Check, Trash2, Clock } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface FormData {
  title: string;
  description: string;
  category: string;
  tags: string;
}

const STORAGE_KEY = 'autosave-form-draft';
const AUTOSAVE_DELAY = 1000; // 1 second debounce

function getInitialData(): FormData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore parse errors
  }
  return { title: '', description: '', category: '', tags: '' };
}

export function FormAutosaveExample() {
  const [formData, setFormData] = useState<FormData>(getInitialData);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [lastSaved, setLastSaved] = useState<Date | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? new Date() : null;
  });
  const [isDirty, setIsDirty] = useState(false);

  // Autosave with debounce
  useEffect(() => {
    if (!isDirty) return;

    setSaveStatus('saving');
    const timeoutId = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
      setSaveStatus('saved');
      setLastSaved(new Date());
      setIsDirty(false);

      // Reset status after a moment
      setTimeout(() => setSaveStatus('idle'), 2000);
    }, AUTOSAVE_DELAY);

    return () => clearTimeout(timeoutId);
  }, [formData, isDirty]);

  const handleChange = useCallback(
    (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
      setIsDirty(true);
    },
    []
  );

  const handleClearDraft = () => {
    localStorage.removeItem(STORAGE_KEY);
    setFormData({ title: '', description: '', category: '', tags: '' });
    setLastSaved(null);
    setIsDirty(false);
    setSaveStatus('idle');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you'd submit to your API here
    alert('Form submitted!\n\n' + JSON.stringify(formData, null, 2));
    handleClearDraft();
  };

  const formatLastSaved = (date: Date) => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);

    if (diffSecs < 5) return 'just now';
    if (diffSecs < 60) return `${diffSecs}s ago`;
    const diffMins = Math.floor(diffSecs / 60);
    if (diffMins < 60) return `${diffMins}m ago`;
    return date.toLocaleTimeString();
  };

  // Update "last saved" display periodically
  const [, setTick] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setTick((t) => t + 1), 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Form Autosave</CardTitle>
          <CardDescription>
            Auto-save drafts to localStorage as user types with debounce
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Status Bar */}
            <div className="flex items-center justify-between p-2 bg-muted/30 rounded-md">
              <div className="flex items-center gap-2 text-sm">
                {saveStatus === 'saving' && (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    <span className="text-muted-foreground">Saving...</span>
                  </>
                )}
                {saveStatus === 'saved' && (
                  <>
                    <Check className="h-4 w-4 text-green-500" />
                    <span className="text-green-500">Saved</span>
                  </>
                )}
                {saveStatus === 'idle' && lastSaved && (
                  <>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="text-muted-foreground">
                      Last saved {formatLastSaved(lastSaved)}
                    </span>
                  </>
                )}
                {saveStatus === 'idle' && !lastSaved && (
                  <span className="text-muted-foreground">No draft saved</span>
                )}
              </div>
              {lastSaved && (
                <Button type="button" variant="ghost" size="sm" onClick={handleClearDraft}>
                  <Trash2 className="h-4 w-4 mr-1" />
                  Clear Draft
                </Button>
              )}
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Title</label>
                <Input
                  value={formData.title}
                  onChange={handleChange('title')}
                  placeholder="Enter a title..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={formData.description}
                  onChange={handleChange('description')}
                  placeholder="Write a description..."
                  className="w-full min-h-[100px] p-3 rounded-md border border-input bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Category</label>
                  <Input
                    value={formData.category}
                    onChange={handleChange('category')}
                    placeholder="e.g., Technology"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tags</label>
                  <Input
                    value={formData.tags}
                    onChange={handleChange('tags')}
                    placeholder="e.g., react, typescript"
                  />
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                <Save className="h-4 w-4 mr-2" />
                Submit Form
              </Button>
            </div>
          </form>

          <div className="mt-4 text-xs text-muted-foreground">
            <p>Start typing - your draft is auto-saved after {AUTOSAVE_DELAY / 1000}s of inactivity.</p>
            <p>Refresh the page and your draft will still be here!</p>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Debounced Autosave</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`const AUTOSAVE_DELAY = 1000; // 1 second debounce

// Load initial data from localStorage
const [formData, setFormData] = useState(() => {
  const saved = localStorage.getItem('draft');
  return saved ? JSON.parse(saved) : defaultData;
});

const [isDirty, setIsDirty] = useState(false);

// Autosave effect with debounce
useEffect(() => {
  if (!isDirty) return;

  const timeoutId = setTimeout(() => {
    localStorage.setItem('draft', JSON.stringify(formData));
    setIsDirty(false);
  }, AUTOSAVE_DELAY);

  // Cleanup cancels save if user keeps typing
  return () => clearTimeout(timeoutId);
}, [formData, isDirty]);

// Mark dirty on any change
const handleChange = (field) => (e) => {
  setFormData(prev => ({ ...prev, [field]: e.target.value }));
  setIsDirty(true);
};`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
