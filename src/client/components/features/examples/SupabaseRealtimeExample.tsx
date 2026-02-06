import { useState, useEffect } from 'react';
import { Radio, Users, Send, Loader2, Info } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Message {
  id: string;
  username: string;
  content: string;
  created_at: string;
}

const DEMO_MESSAGES: Message[] = [
  { id: '1', username: 'Alice', content: 'Hey everyone! Ready to start?', created_at: new Date(Date.now() - 120000).toISOString() },
  { id: '2', username: 'Bob', content: 'Yeah, let me grab my coffee first ☕', created_at: new Date(Date.now() - 90000).toISOString() },
  { id: '3', username: 'Alice', content: 'No rush! This realtime sync is pretty cool', created_at: new Date(Date.now() - 60000).toISOString() },
];

export function SupabaseRealtimeExample() {
  const configured = isSupabaseConfigured();
  const [messages, setMessages] = useState<Message[]>(configured ? [] : DEMO_MESSAGES);
  const [newMessage, setNewMessage] = useState('');
  const [username, setUsername] = useState(() => `User_${Math.random().toString(36).slice(2, 6)}`);
  const [loading, setLoading] = useState(configured);
  const [connected, setConnected] = useState(!configured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
      setLoading(false);
      return;
    }

    // Fetch initial messages
    const fetchMessages = async () => {
      try {
        const { data, error } = await supabase
          .from('realtime_messages')
          .select('*')
          .order('created_at', { ascending: true })
          .limit(50);

        if (error) throw error;
        setMessages(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch messages');
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Subscribe to realtime changes
    const channel = supabase
      .channel('realtime_messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'realtime_messages',
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe((status) => {
        setConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [configured]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;

    if (!configured) {
      // Demo mode: add message locally
      const demoMsg: Message = {
        id: crypto.randomUUID(),
        username,
        content: newMessage.trim(),
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, demoMsg]);
      setNewMessage('');
      return;
    }

    try {
      const { error } = await supabase.from('realtime_messages').insert([
        {
          username,
          content: newMessage.trim(),
        },
      ]);

      if (error) throw error;
      setNewMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    }
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Using local messages. Add Supabase credentials to enable real multi-client sync.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Realtime Subscriptions</CardTitle>
          <CardDescription>Live data updates with Supabase Realtime</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {/* Connection Status */}
          <div className="flex items-center justify-between p-2 bg-muted/30 rounded-md">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${connected ? 'bg-green-500' : 'bg-yellow-500'}`}
              />
              <span className="text-sm text-muted-foreground">
                {connected ? 'Connected to realtime' : 'Connecting...'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-32 h-7 text-xs"
                placeholder="Username"
              />
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Messages Area */}
          <div className="border rounded-md">
            <div className="p-3 border-b bg-muted/30 flex items-center gap-2">
              <Radio className="h-4 w-4 text-primary" />
              <span className="font-medium">Live Chat</span>
            </div>

            <div className="h-64 overflow-y-auto p-4 space-y-2">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No messages yet. Send the first one!</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`p-2 rounded-md ${
                      msg.username === username ? 'bg-primary/10 ml-8' : 'bg-muted mr-8'
                    }`}
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-medium text-primary">{msg.username}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(msg.created_at).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm">{msg.content}</p>
                  </div>
                ))
              )}
            </div>

            <div className="p-3 border-t flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              />
              <Button onClick={sendMessage} disabled={!newMessage.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            {configured
              ? 'Open this page in multiple tabs to see realtime sync'
              : 'In demo mode, messages are local. Add Supabase for multi-tab sync.'}
          </p>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Realtime Subscriptions</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Subscribe to INSERT events on a table
const channel = supabase
  .channel('my-channel')
  .on(
    'postgres_changes',
    {
      event: 'INSERT', // or 'UPDATE', 'DELETE', '*'
      schema: 'public',
      table: 'messages',
    },
    (payload) => {
      console.log('New message:', payload.new);
      setMessages(prev => [...prev, payload.new]);
    }
  )
  .subscribe();

// Cleanup on unmount
return () => supabase.removeChannel(channel);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
