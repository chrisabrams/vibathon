import { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Trash2, Check, Loader2, Info, Link } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface StoredFile {
  name: string;
  url: string;
  created_at: string;
  isDemo?: boolean;
}

const DEMO_FILES: StoredFile[] = [
  { name: 'landscape.jpg', url: 'https://picsum.photos/seed/demo1/400/300', created_at: new Date(Date.now() - 86400000).toISOString(), isDemo: true },
  { name: 'profile.png', url: 'https://picsum.photos/seed/demo2/400/400', created_at: new Date(Date.now() - 172800000).toISOString(), isDemo: true },
  { name: 'document.pdf', url: '#', created_at: new Date(Date.now() - 259200000).toISOString(), isDemo: true },
];

export function SupabaseStorageExample() {
  const configured = isSupabaseConfigured();
  const [files, setFiles] = useState<StoredFile[]>(configured ? [] : DEMO_FILES);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const BUCKET_NAME = 'uploads';

  useEffect(() => {
    if (configured) {
      fetchFiles();
    } else {
      setLoading(false);
    }
  }, [configured]);

  const fetchFiles = async () => {
    try {
      const { data, error } = await supabase.storage.from(BUCKET_NAME).list('', {
        limit: 20,
        sortBy: { column: 'created_at', order: 'desc' },
      });

      if (error) throw error;

      const filesWithUrls = await Promise.all(
        (data || [])
          .filter((file) => file.name !== '.emptyFolderPlaceholder')
          .map(async (file) => {
            const { data: urlData } = supabase.storage.from(BUCKET_NAME).getPublicUrl(file.name);
            return {
              name: file.name,
              url: urlData.publicUrl,
              created_at: file.created_at || new Date().toISOString(),
            };
          })
      );

      setFiles(filesWithUrls);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch files');
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError(null);

    if (!configured) {
      // Demo mode: simulate upload with local preview
      const reader = new FileReader();
      reader.onload = () => {
        const newFile: StoredFile = {
          name: file.name,
          url: reader.result as string,
          created_at: new Date().toISOString(),
          isDemo: true,
        };
        setFiles((prev) => [newFile, ...prev]);
        setUploading(false);
      };
      reader.readAsDataURL(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      return;
    }

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage.from(BUCKET_NAME).upload(fileName, file);

      if (uploadError) throw uploadError;

      await fetchFiles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async (fileName: string) => {
    if (!configured) {
      // Demo mode: remove from local state
      setFiles(files.filter((f) => f.name !== fileName));
      return;
    }

    try {
      const { error } = await supabase.storage.from(BUCKET_NAME).remove([fileName]);

      if (error) throw error;
      setFiles(files.filter((f) => f.name !== fileName));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleCopy = (url: string, name: string) => {
    navigator.clipboard.writeText(url);
    setCopied(name);
    setTimeout(() => setCopied(null), 2000);
  };

  const isImage = (fileName: string) => {
    return /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(fileName);
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Files are stored locally in memory. Add Supabase for persistent cloud storage.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>File Storage</CardTitle>
          <CardDescription>Upload and manage files with Supabase Storage</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {/* Upload Area */}
          <label
            className={`border-2 border-dashed rounded-md p-8 flex flex-col items-center justify-center cursor-pointer transition-colors ${
              uploading ? 'border-primary/50 bg-primary/5' : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-2" />
                <p className="text-sm text-muted-foreground">Uploading...</p>
              </>
            ) : (
              <>
                <Upload className="h-8 w-8 text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Click to upload a file</p>
                <p className="text-xs text-muted-foreground mt-1">Images, documents, etc.</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
          </label>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Files Grid */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Uploaded Files</h4>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : files.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border rounded-md">
                <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No files uploaded yet</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {files.map((file) => (
                  <div key={file.name} className="border rounded-md overflow-hidden group">
                    {isImage(file.name) ? (
                      <div className="aspect-square bg-muted">
                        <img
                          src={file.url}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="aspect-square bg-muted flex items-center justify-center">
                        <div className="text-center p-2">
                          <div className="text-2xl mb-1">📄</div>
                          <p className="text-xs text-muted-foreground truncate">{file.name}</p>
                        </div>
                      </div>
                    )}
                    <div className="p-2 flex items-center justify-between gap-1">
                      <p className="text-xs truncate flex-1" title={file.name}>
                        {file.name}
                      </p>
                      <div className="flex gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => handleCopy(file.url, file.name)}
                        >
                          {copied === file.name ? (
                            <Check className="h-3 w-3 text-green-500" />
                          ) : (
                            <Link className="h-3 w-3" />
                          )}
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-6 w-6"
                          onClick={() => handleDelete(file.name)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Supabase Storage</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Upload a file
const { data, error } = await supabase.storage
  .from('uploads')
  .upload(fileName, file);

// Get public URL
const { data } = supabase.storage
  .from('uploads')
  .getPublicUrl(fileName);

// List files
const { data } = await supabase.storage
  .from('uploads')
  .list('', { limit: 20 });

// Delete a file
await supabase.storage
  .from('uploads')
  .remove([fileName]);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
