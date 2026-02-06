import { useState } from 'react';
import { Users, Loader2, Send, RefreshCw } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const NPC_PRESETS = [
  {
    name: 'Grizzled Innkeeper',
    personality: 'A weathered innkeeper who has seen too much. Speaks in a gruff but caring manner. Knows all the local gossip and rumors about strange happenings in the nearby forest.',
    greeting: '*wipes down the bar with a stained rag* Another traveler, eh? Name\'s Bartholomew. What brings you to the Rusty Anchor?',
  },
  {
    name: 'Mysterious Merchant',
    personality: 'An enigmatic traveling merchant who deals in rare and unusual items. Speaks in riddles and always seems to know more than they let on.',
    greeting: '*a hooded figure emerges from the shadows, trinkets jingling* Ahh, a customer with... interesting fate lines. I have just the thing you seek, though you may not know it yet.',
  },
  {
    name: 'Excitable Scholar',
    personality: 'A young academic obsessed with ancient history and forgotten civilizations. Gets distracted easily but has encyclopedic knowledge. Tends to ramble when excited.',
    greeting: '*looks up from a pile of dusty scrolls, adjusting spectacles* Oh! OH! A visitor! You wouldn\'t happen to know anything about pre-cataclysm architecture, would you? No matter, no matter - how can I help?',
  },
];

export function NPCDialogueExample() {
  const [npcName, setNpcName] = useState(NPC_PRESETS[0].name);
  const [npcPersonality, setNpcPersonality] = useState(NPC_PRESETS[0].personality);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: NPC_PRESETS[0].greeting },
  ]);
  const [input, setInput] = useState('');

  const chatMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      setMessages((prev) => [...prev, { role: 'assistant', content: data.content }]);
    },
  });

  const handleSend = () => {
    if (!input.trim() || chatMutation.isPending) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);

    const systemPrompt = `You are roleplaying as an NPC named "${npcName}" in a fantasy setting.

Character personality: ${npcPersonality}

Rules:
- Stay completely in character at all times
- Use *asterisks* for actions and descriptions
- React naturally to the player's words and actions
- Never break character or acknowledge being an AI
- Keep responses concise (2-4 sentences typically)
- Add atmospheric details when appropriate`;

    chatMutation.mutate({
      model: 'google/gemini-2.0-flash-001',
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map((m) => ({ role: m.role, content: m.content })),
        { role: 'user', content: userMessage },
      ],
    });
  };

  const handlePresetSelect = (preset: typeof NPC_PRESETS[0]) => {
    setNpcName(preset.name);
    setNpcPersonality(preset.personality);
    setMessages([{ role: 'assistant', content: preset.greeting }]);
  };

  const handleReset = () => {
    const currentPreset = NPC_PRESETS.find((p) => p.name === npcName) || NPC_PRESETS[0];
    setMessages([{ role: 'assistant', content: currentPreset.greeting }]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>NPC Dialogue</CardTitle>
          <CardDescription>
            Create interactive NPCs for games using AI roleplay models
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* NPC Presets */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Quick Presets</label>
            <div className="flex flex-wrap gap-2">
              {NPC_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  onClick={() => handlePresetSelect(preset)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                    npcName === preset.name
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* NPC Configuration */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-sm font-medium">NPC Name</label>
              <Input
                value={npcName}
                onChange={(e) => setNpcName(e.target.value)}
                placeholder="Enter NPC name..."
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Personality</label>
              <Textarea
                value={npcPersonality}
                onChange={(e) => setNpcPersonality(e.target.value)}
                placeholder="Describe the NPC's personality..."
                rows={2}
              />
            </div>
          </div>

          {/* Chat Area */}
          <div className="border rounded-md">
            <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                <span className="font-medium">{npcName}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                <RefreshCw className="h-3 w-3 mr-1" />
                Reset
              </Button>
            </div>

            <div className="h-64 overflow-y-auto p-4 space-y-3">
              {messages.map((message, i) => (
                <div
                  key={i}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {chatMutation.isPending && (
                <div className="flex justify-start">
                  <div className="bg-muted p-3 rounded-lg">
                    <Loader2 className="h-4 w-4 animate-spin" />
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Say something to the NPC..."
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
              />
              <Button onClick={handleSend} disabled={chatMutation.isPending || !input.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {chatMutation.isError && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{chatMutation.error.message}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: NPC Roleplay</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// System prompt for NPC roleplay
const systemPrompt = \`You are roleplaying as "\${npcName}".
Character: \${personality}

Rules:
- Stay in character at all times
- Use *asterisks* for actions
- Keep responses concise\`;

// Use a fast model for responsive dialogue
const response = await openrouter.chat({
  model: 'google/gemini-2.0-flash-001',
  messages: [
    { role: 'system', content: systemPrompt },
    ...conversationHistory,
  ],
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
