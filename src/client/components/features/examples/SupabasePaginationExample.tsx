import { useState, useEffect, useMemo } from 'react';
import { List, ChevronLeft, ChevronRight, Loader2, Info, Filter, ArrowUpDown } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  created_at: string;
}

const PAGE_SIZE = 5;
const CATEGORIES = ['All', 'Electronics', 'Clothing', 'Books', 'Home'];

const DEMO_PRODUCTS: Product[] = [
  { id: '1', name: 'Laptop Pro', category: 'Electronics', price: 1299.99, created_at: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: '2', name: 'Wireless Mouse', category: 'Electronics', price: 49.99, created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: '3', name: 'USB-C Hub', category: 'Electronics', price: 79.99, created_at: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: '4', name: 'Cotton T-Shirt', category: 'Clothing', price: 29.99, created_at: new Date(Date.now() - 86400000 * 4).toISOString() },
  { id: '5', name: 'Denim Jacket', category: 'Clothing', price: 89.99, created_at: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: '6', name: 'Running Shoes', category: 'Clothing', price: 129.99, created_at: new Date(Date.now() - 86400000 * 6).toISOString() },
  { id: '7', name: 'JavaScript Book', category: 'Books', price: 39.99, created_at: new Date(Date.now() - 86400000 * 7).toISOString() },
  { id: '8', name: 'Design Patterns', category: 'Books', price: 54.99, created_at: new Date(Date.now() - 86400000 * 8).toISOString() },
  { id: '9', name: 'Coffee Maker', category: 'Home', price: 89.99, created_at: new Date(Date.now() - 86400000 * 9).toISOString() },
  { id: '10', name: 'Desk Lamp', category: 'Home', price: 45.99, created_at: new Date(Date.now() - 86400000 * 10).toISOString() },
  { id: '11', name: 'Monitor Stand', category: 'Electronics', price: 69.99, created_at: new Date(Date.now() - 86400000 * 11).toISOString() },
  { id: '12', name: 'Wool Sweater', category: 'Clothing', price: 79.99, created_at: new Date(Date.now() - 86400000 * 12).toISOString() },
];

export function SupabasePaginationExample() {
  const configured = isSupabaseConfigured();
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'created_at'>('created_at');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  // Demo mode: filter and paginate locally
  const filteredDemoProducts = useMemo(() => {
    if (configured) return [];

    let result = [...DEMO_PRODUCTS];

    // Filter by category
    if (category !== 'All') {
      result = result.filter((p) => p.category === category);
    }

    // Filter by price
    if (minPrice) {
      result = result.filter((p) => p.price >= parseFloat(minPrice));
    }
    if (maxPrice) {
      result = result.filter((p) => p.price <= parseFloat(maxPrice));
    }

    // Sort
    result.sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortOrder === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      }
      return sortOrder === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
    });

    return result;
  }, [configured, category, minPrice, maxPrice, sortBy, sortOrder]);

  useEffect(() => {
    if (configured) {
      fetchProducts();
    } else {
      // Demo mode pagination
      const start = page * PAGE_SIZE;
      const end = start + PAGE_SIZE;
      setProducts(filteredDemoProducts.slice(start, end));
      setTotalCount(filteredDemoProducts.length);
    }
  }, [configured, page, category, sortBy, sortOrder, filteredDemoProducts]);

  const fetchProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('products')
        .select('*', { count: 'exact' });

      // Apply category filter
      if (category !== 'All') {
        query = query.eq('category', category);
      }

      // Apply price filters
      if (minPrice) {
        query = query.gte('price', parseFloat(minPrice));
      }
      if (maxPrice) {
        query = query.lte('price', parseFloat(maxPrice));
      }

      // Apply sorting
      query = query.order(sortBy, { ascending: sortOrder === 'asc' });

      // Apply pagination
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;
      query = query.range(from, to);

      const { data, error, count } = await query;

      if (error) throw error;
      setProducts(data || []);
      setTotalCount(count || 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyFilters = () => {
    setPage(0);
    if (configured) {
      fetchProducts();
    }
  };

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Using local sample data. Add Supabase for real database pagination.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Pagination & Filtering</CardTitle>
          <CardDescription>Paginate, sort, and filter data with Supabase</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {/* Filters */}
          <div className="p-4 border rounded-md bg-muted/30 space-y-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Filters</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Category Filter */}
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Category</label>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setPage(0);
                  }}
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Min Price */}
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Min Price</label>
                <Input
                  type="number"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                  className="h-9"
                />
              </div>

              {/* Max Price */}
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Max Price</label>
                <Input
                  type="number"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="999"
                  className="h-9"
                />
              </div>

              {/* Apply Button */}
              <div className="flex items-end">
                <Button onClick={handleApplyFilters} className="w-full h-9">
                  Apply
                </Button>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Results Table */}
          <div className="border rounded-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 text-sm font-medium">
                    <button
                      onClick={() => toggleSort('name')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Name
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="text-left p-3 text-sm font-medium">Category</th>
                  <th className="text-left p-3 text-sm font-medium">
                    <button
                      onClick={() => toggleSort('price')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Price
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="text-left p-3 text-sm font-medium">
                    <button
                      onClick={() => toggleSort('created_at')}
                      className="flex items-center gap-1 hover:text-primary"
                    >
                      Date
                      <ArrowUpDown className="h-3 w-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-muted-foreground">
                      <List className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No products found</p>
                    </td>
                  </tr>
                ) : (
                  products.map((product) => (
                    <tr key={product.id} className="border-t">
                      <td className="p-3 text-sm">{product.name}</td>
                      <td className="p-3 text-sm">
                        <span className="px-2 py-0.5 rounded-full bg-muted text-xs">
                          {product.category}
                        </span>
                      </td>
                      <td className="p-3 text-sm font-mono">${product.price.toFixed(2)}</td>
                      <td className="p-3 text-sm text-muted-foreground">
                        {new Date(product.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Showing {page * PAGE_SIZE + 1}-{Math.min((page + 1) * PAGE_SIZE, totalCount)} of{' '}
              {totalCount}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 0}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">
                Page {page + 1} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages - 1}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Pagination & Filtering</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Build query with filters, sorting, and pagination
let query = supabase
  .from('products')
  .select('*', { count: 'exact' }); // Get total count

// Apply filters
if (category !== 'All') {
  query = query.eq('category', category);
}
query = query.gte('price', minPrice).lte('price', maxPrice);

// Apply sorting
query = query.order('price', { ascending: true });

// Apply pagination (offset-based)
const from = page * PAGE_SIZE;
const to = from + PAGE_SIZE - 1;
query = query.range(from, to);

const { data, count } = await query;`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
