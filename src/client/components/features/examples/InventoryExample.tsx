import { useState, useEffect } from 'react';
import { Package, Plus, Trash2, Loader2, Info, Coins, Shield, Sword, Heart } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/client/lib/supabase';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface InventoryItem {
  id: string;
  player_id: string;
  item_name: string;
  item_type: string;
  quantity: number;
  acquired_at: string;
}

const ITEM_TYPES = [
  { type: 'weapon', icon: Sword, color: 'text-red-500' },
  { type: 'armor', icon: Shield, color: 'text-blue-500' },
  { type: 'consumable', icon: Heart, color: 'text-green-500' },
  { type: 'currency', icon: Coins, color: 'text-yellow-500' },
  { type: 'misc', icon: Package, color: 'text-gray-500' },
];

const SAMPLE_ITEMS = [
  { name: 'Iron Sword', type: 'weapon' },
  { name: 'Leather Armor', type: 'armor' },
  { name: 'Health Potion', type: 'consumable' },
  { name: 'Gold Coins', type: 'currency' },
  { name: 'Ancient Key', type: 'misc' },
  { name: 'Fire Staff', type: 'weapon' },
  { name: 'Magic Shield', type: 'armor' },
  { name: 'Mana Potion', type: 'consumable' },
];

const DEMO_INVENTORY: InventoryItem[] = [
  { id: '1', player_id: 'demo', item_name: 'Starter Sword', item_type: 'weapon', quantity: 1, acquired_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '2', player_id: 'demo', item_name: 'Health Potion', item_type: 'consumable', quantity: 3, acquired_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '3', player_id: 'demo', item_name: 'Gold Coins', item_type: 'currency', quantity: 150, acquired_at: new Date().toISOString() },
];

export function InventoryExample() {
  const configured = isSupabaseConfigured();
  const [inventory, setInventory] = useState<InventoryItem[]>(configured ? [] : DEMO_INVENTORY);
  const [playerId] = useState(() => {
    const stored = localStorage.getItem('demo-player-id');
    if (stored) return stored;
    const newId = crypto.randomUUID();
    localStorage.setItem('demo-player-id', newId);
    return newId;
  });
  const [loading, setLoading] = useState(configured);
  const [error, setError] = useState<string | null>(null);
  const [newItemName, setNewItemName] = useState('');
  const [newItemType, setNewItemType] = useState('misc');

  useEffect(() => {
    if (configured) {
      fetchInventory();
    }
  }, [configured, playerId]);

  const fetchInventory = async () => {
    try {
      const { data, error } = await supabase
        .from('inventory')
        .select('*')
        .eq('player_id', playerId)
        .order('acquired_at', { ascending: false });

      if (error) throw error;
      setInventory(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  const addItem = async (name: string, type: string, quantity: number = 1) => {
    setError(null);

    // Check if item already exists
    const existing = inventory.find(
      (item) => item.item_name === name && item.item_type === type
    );

    if (!configured) {
      // Demo mode: local state only
      if (existing) {
        setInventory((prev) =>
          prev.map((item) =>
            item.id === existing.id ? { ...item, quantity: item.quantity + quantity } : item
          )
        );
      } else {
        const newItem: InventoryItem = {
          id: crypto.randomUUID(),
          player_id: playerId,
          item_name: name,
          item_type: type,
          quantity,
          acquired_at: new Date().toISOString(),
        };
        setInventory((prev) => [newItem, ...prev]);
      }
      return;
    }

    try {
      if (existing) {
        const { error } = await supabase
          .from('inventory')
          .update({ quantity: existing.quantity + quantity })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('inventory').insert([
          {
            player_id: playerId,
            item_name: name,
            item_type: type,
            quantity,
          },
        ]);

        if (error) throw error;
      }

      await fetchInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item');
    }
  };

  const removeItem = async (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;

    if (!configured) {
      // Demo mode: local state only
      if (item.quantity > 1) {
        setInventory((prev) =>
          prev.map((i) => (i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i))
        );
      } else {
        setInventory((prev) => prev.filter((i) => i.id !== itemId));
      }
      return;
    }

    try {
      if (item.quantity > 1) {
        const { error } = await supabase
          .from('inventory')
          .update({ quantity: item.quantity - 1 })
          .eq('id', itemId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from('inventory').delete().eq('id', itemId);

        if (error) throw error;
      }

      await fetchInventory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove item');
    }
  };

  const handleAddCustomItem = () => {
    if (!newItemName.trim()) return;
    addItem(newItemName.trim(), newItemType);
    setNewItemName('');
  };

  const handleAddRandomItem = () => {
    const item = SAMPLE_ITEMS[Math.floor(Math.random() * SAMPLE_ITEMS.length)];
    addItem(item.name, item.type);
  };

  const getItemIcon = (type: string) => {
    const itemType = ITEM_TYPES.find((t) => t.type === type) || ITEM_TYPES[4];
    const Icon = itemType.icon;
    return <Icon className={`h-5 w-5 ${itemType.color}`} />;
  };

  const groupedInventory = inventory.reduce(
    (acc, item) => {
      if (!acc[item.item_type]) acc[item.item_type] = [];
      acc[item.item_type].push(item);
      return acc;
    },
    {} as Record<string, InventoryItem[]>
  );

  const DemoBanner = () => (
    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-md mb-4">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium text-blue-500">Demo Mode</p>
          <p className="text-xs text-muted-foreground">
            Using local data. Add Supabase credentials to persist inventory across sessions.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Inventory System</CardTitle>
          <CardDescription>
            Persistent item storage - items are saved and recalled across sessions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!configured && <DemoBanner />}

          {/* Player Info */}
          <div className="p-3 bg-muted/30 rounded-md flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Your Character</p>
              <p className="text-xs text-muted-foreground font-mono">
                ID: {playerId.slice(0, 8)}...
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">{inventory.length} unique items</p>
              <p className="text-xs text-muted-foreground">
                {inventory.reduce((sum, i) => sum + i.quantity, 0)} total
              </p>
            </div>
          </div>

          {/* Add Item */}
          <div className="p-4 border rounded-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Acquire Item</span>
              <Button variant="ghost" size="sm" onClick={handleAddRandomItem}>
                Random Loot
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                value={newItemName}
                onChange={(e) => setNewItemName(e.target.value)}
                placeholder="Item name..."
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleAddCustomItem()}
              />
              <select
                value={newItemType}
                onChange={(e) => setNewItemType(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {ITEM_TYPES.map((type) => (
                  <option key={type.type} value={type.type}>
                    {type.type}
                  </option>
                ))}
              </select>
              <Button onClick={handleAddCustomItem} disabled={!newItemName.trim()}>
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Quick Add Buttons */}
            <div className="flex flex-wrap gap-2">
              {SAMPLE_ITEMS.slice(0, 4).map((item) => (
                <button
                  key={item.name}
                  onClick={() => addItem(item.name, item.type)}
                  className="text-xs px-2 py-1 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground transition-colors"
                >
                  + {item.name}
                </button>
              ))}
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Inventory Display */}
          <div className="border rounded-md">
            <div className="p-3 border-b bg-muted/30 flex items-center gap-2">
              <Package className="h-4 w-4" />
              <span className="font-medium">Inventory</span>
            </div>

            {loading ? (
              <div className="p-8 text-center">
                <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
              </div>
            ) : inventory.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Your inventory is empty</p>
                <p className="text-xs">Acquire items to see them here</p>
              </div>
            ) : (
              <div className="divide-y">
                {ITEM_TYPES.map(({ type }) => {
                  const items = groupedInventory[type];
                  if (!items?.length) return null;

                  return (
                    <div key={type} className="p-3">
                      <p className="text-xs font-medium text-muted-foreground uppercase mb-2">
                        {type}
                      </p>
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center gap-3 p-2 rounded-md bg-muted/30"
                          >
                            {getItemIcon(item.item_type)}
                            <div className="flex-1">
                              <p className="font-medium text-sm">{item.item_name}</p>
                              <p className="text-xs text-muted-foreground">
                                Acquired {new Date(item.acquired_at).toLocaleDateString()}
                              </p>
                            </div>
                            {item.quantity > 1 && (
                              <span className="px-2 py-0.5 rounded-full bg-muted text-xs font-mono">
                                x{item.quantity}
                              </span>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => removeItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground text-center">
            {configured
              ? 'Items persist in the database - refresh the page and they\'ll still be here!'
              : 'In demo mode, items reset on page refresh. Add Supabase for persistence.'}
          </p>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Persistent Inventory</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Fetch player's inventory
const { data: inventory } = await supabase
  .from('inventory')
  .select('*')
  .eq('player_id', odeslat_id);

// Add item (or increase quantity if exists)
const existing = inventory.find(i => i.item_name === name);
if (existing) {
  await supabase
    .from('inventory')
    .update({ quantity: existing.quantity + 1 })
    .eq('id', existing.id);
} else {
  await supabase.from('inventory').insert([
    { player_id, item_name: name, item_type: type }
  ]);
}

// Use item (decrease quantity or delete)
if (item.quantity > 1) {
  await supabase.from('inventory')
    .update({ quantity: item.quantity - 1 })
    .eq('id', item.id);
} else {
  await supabase.from('inventory').delete().eq('id', item.id);
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
