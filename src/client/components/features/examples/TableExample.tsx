import { useState, useMemo } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

// Sample data
const data = [
  { id: 1, name: 'Alice Johnson', email: 'alice@example.com', role: 'Developer', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@example.com', role: 'Designer', status: 'Active' },
  { id: 3, name: 'Carol Williams', email: 'carol@example.com', role: 'Manager', status: 'Inactive' },
  { id: 4, name: 'David Brown', email: 'david@example.com', role: 'Developer', status: 'Active' },
  { id: 5, name: 'Eva Martinez', email: 'eva@example.com', role: 'Designer', status: 'Active' },
  { id: 6, name: 'Frank Garcia', email: 'frank@example.com', role: 'Developer', status: 'Inactive' },
  { id: 7, name: 'Grace Lee', email: 'grace@example.com', role: 'Manager', status: 'Active' },
  { id: 8, name: 'Henry Wilson', email: 'henry@example.com', role: 'Developer', status: 'Active' },
  { id: 9, name: 'Ivy Taylor', email: 'ivy@example.com', role: 'Designer', status: 'Active' },
  { id: 10, name: 'Jack Anderson', email: 'jack@example.com', role: 'Developer', status: 'Inactive' },
  { id: 11, name: 'Karen Thomas', email: 'karen@example.com', role: 'Manager', status: 'Active' },
  { id: 12, name: 'Leo Jackson', email: 'leo@example.com', role: 'Developer', status: 'Active' },
];

type SortKey = 'name' | 'email' | 'role' | 'status';
type SortOrder = 'asc' | 'desc';

const PAGE_SIZE = 5;

export function TableExample() {
  const [filter, setFilter] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [page, setPage] = useState(1);

  // Filter and sort data
  const processedData = useMemo(() => {
    let result = [...data];

    // Filter
    if (filter) {
      const lowerFilter = filter.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(lowerFilter) ||
          item.email.toLowerCase().includes(lowerFilter) ||
          item.role.toLowerCase().includes(lowerFilter)
      );
    }

    // Sort
    result.sort((a, b) => {
      const aVal = a[sortKey].toLowerCase();
      const bVal = b[sortKey].toLowerCase();
      if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [filter, sortKey, sortOrder]);

  // Paginate
  const totalPages = Math.ceil(processedData.length / PAGE_SIZE);
  const paginatedData = processedData.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('asc');
    }
  };

  const SortableHeader = ({ column, label }: { column: SortKey; label: string }) => (
    <th className="text-left p-3">
      <button
        className="flex items-center gap-1 hover:text-foreground text-muted-foreground font-medium"
        onClick={() => handleSort(column)}
      >
        {label}
        <ArrowUpDown className={`h-4 w-4 ${sortKey === column ? 'text-foreground' : ''}`} />
      </button>
    </th>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Data Table</CardTitle>
          <CardDescription>
            Sortable columns, filtering, and pagination. Use with TanStack Table for complex needs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Filter */}
          <Input
            placeholder="Filter by name, email, or role..."
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(1); // Reset to first page on filter
            }}
            className="max-w-sm"
          />

          {/* Table */}
          <div className="border rounded-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <SortableHeader column="name" label="Name" />
                  <SortableHeader column="email" label="Email" />
                  <SortableHeader column="role" label="Role" />
                  <SortableHeader column="status" label="Status" />
                </tr>
              </thead>
              <tbody className="divide-y">
                {paginatedData.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-4 text-center text-muted-foreground">
                      No results found
                    </td>
                  </tr>
                ) : (
                  paginatedData.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/50">
                      <td className="p-3 font-medium">{item.name}</td>
                      <td className="p-3 text-muted-foreground">{item.email}</td>
                      <td className="p-3">{item.role}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            item.status === 'Active'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {item.status}
                        </span>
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
              Showing {(page - 1) * PAGE_SIZE + 1} to {Math.min(page * PAGE_SIZE, processedData.length)} of{' '}
              {processedData.length} results
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="flex items-center px-2 text-sm">
                Page {page} of {totalPages || 1}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage(page + 1)}
                disabled={page >= totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
