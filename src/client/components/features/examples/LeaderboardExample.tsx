import { useState, useEffect } from 'react';
import { Trophy, Medal, Loader2, Info, Plus, RefreshCw } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface LeaderboardEntry {
  id: string;
  player_name: string;
  score: number;
  created_at: string;
}

const DEMO_ENTRIES: LeaderboardEntry[] = [
  { id: '1', player_name: 'SpeedRunner', score: 9850, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '2', player_name: 'ProGamer', score: 8720, created_at: new Date(Date.now() - 7200000).toISOString() },
  { id: '3', player_name: 'NightOwl', score: 7500, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '4', player_name: 'CasualPlayer', score: 5200, created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: '5', player_name: 'NewPlayer', score: 2100, created_at: new Date(Date.now() - 259200000).toISOString() },
];

export function LeaderboardExample() {
  const configured = isSupabaseConfigured();
  const [entries, setEntries] = useState<LeaderboardEntry[]>(configured ? [] : DEMO_ENTRIES);
  const [playerName, setPlayerName] = useState('');
  const [score, setScore] = useState('');
  const [loading, setLoading] = useState(configured);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (configured) {
      fetchLeaderboard();
    }
  }, [configured]);

  const fetchLeaderboard = async () => {
    try {
      const { data, error } = await supabase
        .from('leaderboard')
        .select('*')
        .order('score', { ascending: false })
        .limit(10);

      if (error) throw error;
      setEntries(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch leaderboard');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitScore = async () => {
    if (!playerName.trim() || !score) return;

    setSubmitting(true);
    setError(null);

    if (!configured) {
      // Demo mode: local state only
      const newEntry: LeaderboardEntry = {
        id: crypto.randomUUID(),
        player_name: playerName.trim(),
        score: parseInt(score),
        created_at: new Date().toISOString(),
      };
      setEntries((prev) =>
        [...prev, newEntry].sort((a, b) => b.score - a.score).slice(0, 10)
      );
      setPlayerName('');
      setScore('');
      setSubmitting(false);
      return;
    }

    try {
      const { error } = await supabase.from('leaderboard').insert([
        {
          player_name: playerName.trim(),
          score: parseInt(score),
        },
      ]);

      if (error) throw error;

      setPlayerName('');
      setScore('');
      await fetchLeaderboard();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit score');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSimulateScore = () => {
    const names = ['Alex', 'Jordan', 'Sam', 'Taylor', 'Casey', 'Morgan', 'Riley'];
    setPlayerName(names[Math.floor(Math.random() * names.length)]);
    setScore(String(Math.floor(Math.random() * 10000) + 1000));
  };

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-5 w-5 text-yellow-500" />;
      case 1:
        return <Medal className="h-5 w-5 text-gray-400" />;
      case 2:
        return <Medal className="h-5 w-5 text-amber-600" />;
      default:
        return <span className="w-5 text-center text-muted-foreground">{index + 1}</span>;
    }
  };

  const getRankStyle = (index: number) => {
    switch (index) {
      case 0:
        return 'bg-yellow-500/10 border-yellow-500/30';
      case 1:
        return 'bg-gray-500/10 border-gray-500/30';
      case 2:
        return 'bg-amber-500/10 border-amber-500/30';
      default:
        return '';
    }
  };

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Using local data. Add Supabase credentials to your .env to persist scores.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Leaderboard</CardTitle>
          <CardDescription>Track and display high scores</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {/* Submit Score Form */}
          <div className="p-4 border rounded-md bg-muted/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Submit New Score</span>
              <Button variant="ghost" size="sm" onClick={handleSimulateScore}>
                Random
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                placeholder="Player name"
                className="flex-1"
              />
              <Input
                type="number"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="Score"
                className="w-28"
              />
              <Button
                onClick={handleSubmitScore}
                disabled={submitting || !playerName.trim() || !score}
              >
                {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Leaderboard */}
          <div className="border rounded-md">
            <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-yellow-500" />
                <span className="font-medium">Top 10 Scores</span>
              </div>
              {configured && (
                <Button variant="ghost" size="sm" onClick={fetchLeaderboard}>
                  <RefreshCw className="h-3 w-3" />
                </Button>
              )}
            </div>

            {loading ? (
              <div className="p-8 text-center">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              </div>
            ) : entries.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Trophy className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No scores yet. Be the first!</p>
              </div>
            ) : (
              <div className="divide-y">
                {entries.map((entry, index) => (
                  <div
                    key={entry.id}
                    className={`p-3 flex items-center gap-4 ${getRankStyle(index)}`}
                  >
                    <div className="w-8 flex justify-center">{getRankIcon(index)}</div>
                    <div className="flex-1">
                      <p className="font-medium">{entry.player_name}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono font-bold text-lg">
                        {entry.score.toLocaleString()}
                      </p>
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
          <CardTitle className="text-base">Pattern: Leaderboard</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Fetch top scores
const { data } = await supabase
  .from('leaderboard')
  .select('*')
  .order('score', { ascending: false })
  .limit(10);

// Submit new score
await supabase.from('leaderboard').insert([
  { player_name: 'Alex', score: 5000 }
]);

// Get player's rank
const { count } = await supabase
  .from('leaderboard')
  .select('*', { count: 'exact', head: true })
  .gt('score', playerScore);
const rank = (count || 0) + 1;`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
