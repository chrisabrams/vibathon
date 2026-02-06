import { useState, useEffect } from 'react';
import { Database, Plus, Trash2, Edit2, Check, X, Loader2, Info } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Note {
  id: string;
  title: string;
  content: string;
  created_at: string;
}

const DEMO_NOTES: Note[] = [
  { id: '1', title: 'Welcome to Vibathon!', content: 'This is a demo note showing how CRUD works.', created_at: new Date().toISOString() },
  { id: '2', title: 'Getting Started', content: 'Add Supabase credentials to persist data to the cloud.', created_at: new Date(Date.now() - 86400000).toISOString() },
];

export function SupabaseCrudExample() {
  const configured = isSupabaseConfigured();
  const [notes, setNotes] = useState<Note[]>(configured ? [] : DEMO_NOTES);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (configured) {
      fetchNotes();
    }
  }, [configured]);

  const fetchNotes = async () => {
    try {
      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotes(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch notes');
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    if (!newTitle.trim()) return;

    if (!configured) {
      // Demo mode: local state only
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: newTitle.trim(),
        content: newContent.trim(),
        created_at: new Date().toISOString(),
      };
      setNotes([newNote, ...notes]);
      setNewTitle('');
      setNewContent('');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('notes')
        .insert([{ title: newTitle.trim(), content: newContent.trim() }])
        .select()
        .single();

      if (error) throw error;
      setNotes([data, ...notes]);
      setNewTitle('');
      setNewContent('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create note');
    }
  };

  const updateNote = async (id: string) => {
    if (!configured) {
      // Demo mode: local state only
      setNotes(notes.map((n) => (n.id === id ? { ...n, title: editTitle, content: editContent } : n)));
      setEditingId(null);
      return;
    }

    try {
      const { error } = await supabase
        .from('notes')
        .update({ title: editTitle, content: editContent })
        .eq('id', id);

      if (error) throw error;
      setNotes(notes.map((n) => (n.id === id ? { ...n, title: editTitle, content: editContent } : n)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update note');
    }
  };

  const deleteNote = async (id: string) => {
    if (!configured) {
      // Demo mode: local state only
      setNotes(notes.filter((n) => n.id !== id));
      return;
    }

    try {
      const { error } = await supabase.from('notes').delete().eq('id', id);

      if (error) throw error;
      setNotes(notes.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note');
    }
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Using local data. Add <code className="bg-muted px-1 rounded">VITE_SUPABASE_URL</code> and{' '}
            <code className="bg-muted px-1 rounded">VITE_SUPABASE_ANON_KEY</code> to your .env to persist to Supabase.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>CRUD Operations</CardTitle>
          <CardDescription>Basic create, read, update, delete with Supabase</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}
          {/* Create Form */}
          <div className="space-y-2 p-4 border rounded-md bg-muted/30">
            <div className="flex gap-2">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Note title..."
                className="flex-1"
              />
              <Button onClick={createNote} disabled={!newTitle.trim()}>
                <Plus className="h-4 w-4 mr-1" />
                Add
              </Button>
            </div>
            <Input
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Note content (optional)..."
            />
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Notes List */}
          <div className="space-y-2">
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : notes.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No notes yet. Create your first one!</p>
              </div>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="p-3 border rounded-md flex items-start gap-3">
                  {editingId === note.id ? (
                    <div className="flex-1 space-y-2">
                      <Input
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        placeholder="Title"
                      />
                      <Input
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        placeholder="Content"
                      />
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => updateNote(note.id)}>
                          <Check className="h-3 w-3 mr-1" />
                          Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)}>
                          <X className="h-3 w-3 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <h4 className="font-medium">{note.title}</h4>
                        {note.content && (
                          <p className="text-sm text-muted-foreground">{note.content}</p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          {new Date(note.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button size="icon" variant="ghost" onClick={() => startEdit(note)}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => deleteNote(note.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Supabase CRUD</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Create
const { data } = await supabase
  .from('notes')
  .insert([{ title: 'New Note', content: '...' }])
  .select()
  .single();

// Read
const { data } = await supabase
  .from('notes')
  .select('*')
  .order('created_at', { ascending: false });

// Update
await supabase
  .from('notes')
  .update({ title: 'Updated' })
  .eq('id', noteId);

// Delete
await supabase.from('notes').delete().eq('id', noteId);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
