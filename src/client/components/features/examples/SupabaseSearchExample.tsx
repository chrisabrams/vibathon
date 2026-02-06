import { useState, useEffect } from 'react';
import { Search, Loader2, Info, Database } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Article {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

const SAMPLE_ARTICLES = [
  { title: 'Getting Started with React', content: 'React is a JavaScript library for building user interfaces. It uses a component-based architecture and virtual DOM for efficient rendering.' },
  { title: 'Introduction to TypeScript', content: 'TypeScript adds static typing to JavaScript. It helps catch errors early and improves developer experience with better tooling support.' },
  { title: 'Building APIs with Node.js', content: 'Node.js allows you to run JavaScript on the server. Express is a popular framework for building RESTful APIs and web applications.' },
  { title: 'Database Design Fundamentals', content: 'Good database design involves normalization, indexing, and understanding relationships between entities. PostgreSQL is a powerful choice.' },
  { title: 'CSS Grid and Flexbox', content: 'Modern CSS layout techniques like Grid and Flexbox make responsive design easier. They provide powerful tools for creating complex layouts.' },
];

const DEMO_ARTICLES: Article[] = SAMPLE_ARTICLES.map((a, i) => ({
  id: String(i + 1),
  title: a.title,
  content: a.content,
  created_at: new Date(Date.now() - i * 86400000).toISOString(),
}));

export function SupabaseSearchExample() {
  const configured = isSupabaseConfigured();
  const [allDemoArticles] = useState<Article[]>(DEMO_ARTICLES);
  const [articles, setArticles] = useState<Article[]>(configured ? [] : DEMO_ARTICLES);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(configured);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    if (configured) {
      fetchArticles();
    } else {
      setLoading(false);
    }
  }, [configured]);

  const fetchArticles = async () => {
    try {
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (error) throw error;
      setArticles(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch articles');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      if (!configured) {
        setArticles(allDemoArticles);
      } else {
        fetchArticles();
      }
      return;
    }

    setSearching(true);
    setError(null);

    if (!configured) {
      // Demo mode: local search
      const query = searchQuery.toLowerCase();
      const filtered = allDemoArticles.filter(
        (a) =>
          a.title.toLowerCase().includes(query) || a.content.toLowerCase().includes(query)
      );
      setArticles(filtered);
      setSearching(false);
      return;
    }

    try {
      // Using Postgres full-text search
      const { data, error } = await supabase
        .from('articles')
        .select('*')
        .textSearch('title_content', searchQuery, {
          type: 'websearch',
          config: 'english',
        })
        .limit(20);

      if (error) throw error;
      setArticles(data || []);
    } catch (err) {
      // Fallback to ilike if full-text search isn't set up
      try {
        const { data, error: fallbackError } = await supabase
          .from('articles')
          .select('*')
          .or(`title.ilike.%${searchQuery}%,content.ilike.%${searchQuery}%`)
          .limit(20);

        if (fallbackError) throw fallbackError;
        setArticles(data || []);
      } catch (fallbackErr) {
        setError(fallbackErr instanceof Error ? fallbackErr.message : 'Search failed');
      }
    } finally {
      setSearching(false);
    }
  };

  const seedSampleData = async () => {
    setSeeding(true);
    setError(null);

    try {
      const { error } = await supabase.from('articles').insert(SAMPLE_ARTICLES);

      if (error) throw error;
      await fetchArticles();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to seed data');
    } finally {
      setSeeding(false);
    }
  };

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return text;

    const regex = new RegExp(`(${query.split(' ').join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) =>
      regex.test(part) ? (
        <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Searching local sample data. Add Supabase for Postgres full-text search.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Full-text Search</CardTitle>
          <CardDescription>Search across data using Postgres text search</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {/* Search Input */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search articles..."
                className="pl-9"
              />
            </div>
            <Button onClick={handleSearch} disabled={searching}>
              {searching ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
            </Button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Results */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {articles.length} article{articles.length !== 1 ? 's' : ''} found
              </p>
              {configured && articles.length === 0 && (
                <Button variant="outline" size="sm" onClick={seedSampleData} disabled={seeding}>
                  {seeding ? (
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  ) : (
                    <Database className="h-3 w-3 mr-1" />
                  )}
                  Add Sample Data
                </Button>
              )}
            </div>

            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : articles.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground border rounded-md">
                <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No articles found</p>
                <p className="text-xs mt-1">Try a different search or add some data</p>
              </div>
            ) : (
              <div className="space-y-3">
                {articles.map((article) => (
                  <div key={article.id} className="p-4 border rounded-md">
                    <h4 className="font-medium">
                      {highlightMatch(article.title, searchQuery)}
                    </h4>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {highlightMatch(article.content, searchQuery)}
                    </p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(article.created_at).toLocaleDateString()}
                    </p>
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
          <CardTitle className="text-base">Pattern: Full-text Search</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Postgres full-text search with websearch syntax
const { data } = await supabase
  .from('articles')
  .select('*')
  .textSearch('title_content', 'react typescript', {
    type: 'websearch',  // Supports AND, OR, NOT, quotes
    config: 'english',  // Language config for stemming
  });

// Simple fallback with ILIKE
const { data } = await supabase
  .from('articles')
  .select('*')
  .or('title.ilike.%react%,content.ilike.%react%');`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
