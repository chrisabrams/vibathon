import { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/client/components/ui/input';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

// Sample data
const items = [
  { id: 1, name: 'Apple', category: 'Fruit', color: 'Red' },
  { id: 2, name: 'Banana', category: 'Fruit', color: 'Yellow' },
  { id: 3, name: 'Carrot', category: 'Vegetable', color: 'Orange' },
  { id: 4, name: 'Broccoli', category: 'Vegetable', color: 'Green' },
  { id: 5, name: 'Strawberry', category: 'Fruit', color: 'Red' },
  { id: 6, name: 'Spinach', category: 'Vegetable', color: 'Green' },
  { id: 7, name: 'Orange', category: 'Fruit', color: 'Orange' },
  { id: 8, name: 'Tomato', category: 'Vegetable', color: 'Red' },
];

export function SearchExample() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);

  // Filter items based on search and category
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !category || item.category === category;
      return matchesQuery && matchesCategory;
    });
  }, [query, category]);

  const categories = [...new Set(items.map((i) => i.category))];

  // Update URL with search params (for demonstration)
  const updateUrl = (q: string, cat: string | null) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (cat) params.set('category', cat);
    // In a real app, you'd use TanStack Router's search params
    // navigate({ search: { q, category: cat } });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Search with Filters</CardTitle>
          <CardDescription>
            Filter data client-side. In production, combine with TanStack Router search params for shareable URLs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search items..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                updateUrl(e.target.value, category);
              }}
              className="pl-10"
            />
            {query && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => {
                  setQuery('');
                  updateUrl('', category);
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          {/* Category Filters */}
          <div className="flex gap-2">
            <Button
              variant={category === null ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setCategory(null);
                updateUrl(query, null);
              }}
            >
              All
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={category === cat ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setCategory(cat);
                  updateUrl(query, cat);
                }}
              >
                {cat}
              </Button>
            ))}
          </div>

          {/* Results */}
          <div className="border rounded-md divide-y">
            {filteredItems.length === 0 ? (
              <div className="p-4 text-center text-muted-foreground">
                No items found
              </div>
            ) : (
              filteredItems.map((item) => (
                <div key={item.id} className="p-3 flex items-center justify-between">
                  <div>
                    <span className="font-medium">{item.name}</span>
                    <span className="text-muted-foreground text-sm ml-2">
                      {item.category}
                    </span>
                  </div>
                  <span
                    className="text-xs px-2 py-1 rounded-full"
                    style={{
                      backgroundColor: item.color.toLowerCase() === 'red' ? '#fee2e2' :
                        item.color.toLowerCase() === 'green' ? '#dcfce7' :
                        item.color.toLowerCase() === 'orange' ? '#ffedd5' :
                        item.color.toLowerCase() === 'yellow' ? '#fef9c3' : '#f3f4f6',
                      color: item.color.toLowerCase() === 'red' ? '#991b1b' :
                        item.color.toLowerCase() === 'green' ? '#166534' :
                        item.color.toLowerCase() === 'orange' ? '#9a3412' :
                        item.color.toLowerCase() === 'yellow' ? '#854d0e' : '#374151',
                    }}
                  >
                    {item.color}
                  </span>
                </div>
              ))
            )}
          </div>

          <p className="text-sm text-muted-foreground">
            Showing {filteredItems.length} of {items.length} items
          </p>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: TanStack Router Search Params</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// In route file:
export const Route = createFileRoute('/search')({
  validateSearch: z.object({
    q: z.string().optional(),
    category: z.string().optional(),
  }),
});

// In component:
const { q, category } = Route.useSearch();
const navigate = Route.useNavigate();

// Update URL:
navigate({ search: { q: 'apple', category: 'fruit' } });`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
