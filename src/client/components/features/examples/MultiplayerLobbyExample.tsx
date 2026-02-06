import { useState, useEffect } from 'react';
import { Users, Circle, LogIn, LogOut, Crown, Loader2, Info } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Player {
  odeslat_id: string;
  username: string;
  status: 'online' | 'away' | 'ready';
  joined_at: string;
  is_host: boolean;
}

const LOBBY_CHANNEL = 'game-lobby';

const DEMO_PLAYERS: Player[] = [
  { odeslat_id: 'demo-1', username: 'DragonSlayer99', status: 'ready', joined_at: new Date(Date.now() - 300000).toISOString(), is_host: true },
  { odeslat_id: 'demo-2', username: 'NightWolf', status: 'online', joined_at: new Date(Date.now() - 180000).toISOString(), is_host: false },
  { odeslat_id: 'demo-3', username: 'StarGazer', status: 'away', joined_at: new Date(Date.now() - 60000).toISOString(), is_host: false },
];

export function MultiplayerLobbyExample() {
  const configured = isSupabaseConfigured();
  const [username, setUsername] = useState('');
  const [isJoined, setIsJoined] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [myStatus, setMyStatus] = useState<'online' | 'away' | 'ready'>('online');
  const [playerId] = useState(() => crypto.randomUUID());
  const [isHost, setIsHost] = useState(false);

  useEffect(() => {
    if (!configured || !isJoined) return;

    const channel = supabase.channel(LOBBY_CHANNEL, {
      config: {
        presence: {
          key: playerId,
        },
      },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const playerList: Player[] = [];

        Object.entries(state).forEach(([key, presences]) => {
          const presence = (presences as unknown[])[0] as {
            username: string;
            status: string;
            joined_at: string;
            is_host: boolean;
          };
          if (presence) {
            playerList.push({
              odeslat_id: key,
              username: presence.username,
              status: presence.status as 'online' | 'away' | 'ready',
              joined_at: presence.joined_at,
              is_host: presence.is_host,
            });
          }
        });

        // Sort by join time, host first
        playerList.sort((a, b) => {
          if (a.is_host) return -1;
          if (b.is_host) return 1;
          return new Date(a.joined_at).getTime() - new Date(b.joined_at).getTime();
        });

        setPlayers(playerList);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Check if we're the first player (host)
          const state = channel.presenceState();
          const isFirstPlayer = Object.keys(state).length === 0;
          setIsHost(isFirstPlayer);

          await channel.track({
            username,
            status: myStatus,
            joined_at: new Date().toISOString(),
            is_host: isFirstPlayer,
          });
        }
      });

    return () => {
      channel.unsubscribe();
    };
  }, [configured, isJoined, username, playerId]);

  // Update presence when status changes
  useEffect(() => {
    if (!isJoined || !configured) return;

    const channel = supabase.channel(LOBBY_CHANNEL);
    channel.track({
      username,
      status: myStatus,
      joined_at: new Date().toISOString(),
      is_host: isHost,
    });
  }, [myStatus, isJoined, configured, username, isHost]);

  const handleJoin = () => {
    if (!username.trim()) return;
    setIsJoined(true);

    if (!configured) {
      // Demo mode: add self to demo players
      const me: Player = {
        odeslat_id: playerId,
        username: username.trim(),
        status: myStatus,
        joined_at: new Date().toISOString(),
        is_host: false,
      };
      setPlayers([...DEMO_PLAYERS, me]);
    }
  };

  const handleLeave = () => {
    setIsJoined(false);
    setPlayers([]);
    setIsHost(false);
  };

  // Demo mode: update player status locally
  useEffect(() => {
    if (!configured && isJoined) {
      setPlayers((prev) =>
        prev.map((p) => (p.odeslat_id === playerId ? { ...p, status: myStatus } : p))
      );
    }
  }, [myStatus, configured, isJoined, playerId]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready':
        return 'text-green-500';
      case 'away':
        return 'text-yellow-500';
      default:
        return 'text-blue-500';
    }
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Showing simulated players. Add Supabase for real multiplayer presence.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Multiplayer Lobby</CardTitle>
          <CardDescription>
            See other players and join games using Supabase Realtime Presence
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {!isJoined ? (
            // Join Form
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Username</label>
                <Input
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter a username..."
                  onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                />
              </div>
              <Button onClick={handleJoin} disabled={!username.trim()} className="w-full">
                <LogIn className="h-4 w-4 mr-2" />
                Join Lobby
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                {configured
                  ? 'Open this page in multiple tabs to see other players'
                  : 'In demo mode, other players are simulated. Add Supabase for real multiplayer.'}
              </p>
            </div>
          ) : (
            // Lobby View
            <div className="space-y-4">
              {/* Status Bar */}
              <div className="flex items-center justify-between p-3 bg-muted/30 rounded-md">
                <div className="flex items-center gap-2">
                  <Circle className={`h-3 w-3 fill-current ${getStatusColor(myStatus)}`} />
                  <span className="font-medium">{username}</span>
                  {isHost && (
                    <span className="flex items-center gap-1 text-xs text-yellow-500">
                      <Crown className="h-3 w-3" /> Host
                    </span>
                  )}
                </div>
                <Button variant="ghost" size="sm" onClick={handleLeave}>
                  <LogOut className="h-4 w-4 mr-1" />
                  Leave
                </Button>
              </div>

              {/* Status Toggle */}
              <div className="flex gap-2">
                {(['online', 'ready', 'away'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setMyStatus(status)}
                    className={`flex-1 py-2 px-3 rounded-md text-sm font-medium capitalize transition-colors ${
                      myStatus === status
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {/* Players List */}
              <div className="border rounded-md">
                <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    <span className="font-medium">Players in Lobby</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{players.length} online</span>
                </div>
                <div className="divide-y max-h-64 overflow-y-auto">
                  {players.length === 0 ? (
                    <div className="p-8 text-center text-muted-foreground">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                      <p className="text-sm">Connecting...</p>
                    </div>
                  ) : (
                    players.map((player) => (
                      <div
                        key={player.odeslat_id}
                        className={`p-3 flex items-center justify-between ${
                          player.odeslat_id === playerId ? 'bg-primary/5' : ''
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Circle
                            className={`h-2.5 w-2.5 fill-current ${getStatusColor(player.status)}`}
                          />
                          <span className="font-medium">
                            {player.username}
                            {player.odeslat_id === playerId && (
                              <span className="text-xs text-muted-foreground ml-1">(you)</span>
                            )}
                          </span>
                          {player.is_host && <Crown className="h-4 w-4 text-yellow-500" />}
                        </div>
                        <span className="text-xs text-muted-foreground capitalize">
                          {player.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Ready Count */}
              {players.length > 0 && (
                <div className="text-center text-sm text-muted-foreground">
                  {players.filter((p) => p.status === 'ready').length} of {players.length} players
                  ready
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Realtime Presence</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Create a presence channel
const channel = supabase.channel('lobby', {
  config: { presence: { key: odeslat_id } }
});

// Listen for presence changes
channel.on('presence', { event: 'sync' }, () => {
  const state = channel.presenceState();
  // state = { odeslat_id1: [{ username, status }], ... }
  setPlayers(Object.values(state).flat());
});

// Join and track your presence
channel.subscribe(async (status) => {
  if (status === 'SUBSCRIBED') {
    await channel.track({
      username: 'Player1',
      status: 'online',
    });
  }
});

// Update your status
await channel.track({ username, status: 'ready' });`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
