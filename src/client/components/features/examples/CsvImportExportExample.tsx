import { useState, useRef } from 'react';
import { Upload, Download, FileSpreadsheet, Trash2, Plus } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface DataRow {
  id: string;
  name: string;
  email: string;
  role: string;
}

const INITIAL_DATA: DataRow[] = [
  { id: '1', name: 'Alice Johnson', email: 'alice@example.com', role: 'Developer' },
  { id: '2', name: 'Bob Smith', email: 'bob@example.com', role: 'Designer' },
  { id: '3', name: 'Carol Williams', email: 'carol@example.com', role: 'Manager' },
];

export function CsvImportExportExample() {
  const [data, setData] = useState<DataRow[]>(INITIAL_DATA);
  const [newRow, setNewRow] = useState({ name: '', email: '', role: '' });
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parseCSV = (text: string): DataRow[] => {
    const lines = text.trim().split('\n');
    if (lines.length < 2) throw new Error('CSV must have header and at least one row');

    const headers = lines[0].split(',').map((h) => h.trim().toLowerCase());
    const requiredHeaders = ['name', 'email', 'role'];
    const missingHeaders = requiredHeaders.filter((h) => !headers.includes(h));

    if (missingHeaders.length > 0) {
      throw new Error(`Missing required columns: ${missingHeaders.join(', ')}`);
    }

    const nameIdx = headers.indexOf('name');
    const emailIdx = headers.indexOf('email');
    const roleIdx = headers.indexOf('role');

    return lines.slice(1).map((line) => {
      const values = line.split(',').map((v) => v.trim());
      return {
        id: crypto.randomUUID(),
        name: values[nameIdx] || '',
        email: values[emailIdx] || '',
        role: values[roleIdx] || '',
      };
    });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportError(null);
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const imported = parseCSV(text);
        setData((prev) => [...prev, ...imported]);
      } catch (err) {
        setImportError(err instanceof Error ? err.message : 'Failed to parse CSV');
      }
    };

    reader.onerror = () => {
      setImportError('Failed to read file');
    };

    reader.readAsText(file);

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const exportToCSV = () => {
    const headers = ['name', 'email', 'role'];
    const csvContent = [
      headers.join(','),
      ...data.map((row) => `${row.name},${row.email},${row.role}`),
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportToJSON = () => {
    const jsonContent = JSON.stringify(data.map(({ id, ...rest }) => rest), null, 2);
    const blob = new Blob([jsonContent], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'data.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const addRow = () => {
    if (!newRow.name.trim() || !newRow.email.trim()) return;
    setData([...data, { id: crypto.randomUUID(), ...newRow }]);
    setNewRow({ name: '', email: '', role: '' });
  };

  const deleteRow = (id: string) => {
    setData(data.filter((row) => row.id !== id));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>CSV Import/Export</CardTitle>
          <CardDescription>Import data from CSV files and export to CSV or JSON</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Import/Export Buttons */}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="h-4 w-4 mr-2" />
              Import CSV
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleImport}
              className="hidden"
            />
            <Button variant="outline" onClick={exportToCSV}>
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={exportToJSON}>
              <Download className="h-4 w-4 mr-2" />
              Export JSON
            </Button>
          </div>

          {/* Import Error */}
          {importError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{importError}</p>
            </div>
          )}

          {/* Add Row Form */}
          <div className="flex gap-2">
            <Input
              value={newRow.name}
              onChange={(e) => setNewRow({ ...newRow, name: e.target.value })}
              placeholder="Name"
              className="flex-1"
            />
            <Input
              value={newRow.email}
              onChange={(e) => setNewRow({ ...newRow, email: e.target.value })}
              placeholder="Email"
              className="flex-1"
            />
            <Input
              value={newRow.role}
              onChange={(e) => setNewRow({ ...newRow, role: e.target.value })}
              placeholder="Role"
              className="flex-1"
            />
            <Button onClick={addRow} disabled={!newRow.name.trim() || !newRow.email.trim()}>
              <Plus className="h-4 w-4" />
            </Button>
          </div>

          {/* Data Table */}
          <div className="border rounded-md overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 text-sm font-medium">Name</th>
                  <th className="text-left p-3 text-sm font-medium">Email</th>
                  <th className="text-left p-3 text-sm font-medium">Role</th>
                  <th className="w-12"></th>
                </tr>
              </thead>
              <tbody>
                {data.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-muted-foreground">
                      <FileSpreadsheet className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No data yet. Import a CSV or add rows manually.</p>
                    </td>
                  </tr>
                ) : (
                  data.map((row) => (
                    <tr key={row.id} className="border-t">
                      <td className="p-3 text-sm">{row.name}</td>
                      <td className="p-3 text-sm text-muted-foreground">{row.email}</td>
                      <td className="p-3 text-sm">
                        <span className="px-2 py-0.5 bg-muted rounded text-xs">{row.role}</span>
                      </td>
                      <td className="p-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => deleteRow(row.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="text-xs text-muted-foreground">
            <p>CSV format: name,email,role (with header row)</p>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: CSV Import/Export</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Parse CSV to objects
const parseCSV = (text: string) => {
  const lines = text.trim().split('\\n');
  const headers = lines[0].split(',');

  return lines.slice(1).map(line => {
    const values = line.split(',');
    return headers.reduce((obj, header, i) => {
      obj[header.trim()] = values[i]?.trim();
      return obj;
    }, {});
  });
};

// Export to CSV and download
const exportToCSV = (data: object[]) => {
  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','),
    ...data.map(row => headers.map(h => row[h]).join(','))
  ].join('\\n');

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.csv';
  a.click();
};`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
