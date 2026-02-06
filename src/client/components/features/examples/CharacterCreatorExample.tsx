import { useState } from 'react';
import { Wand2, Loader2, Dices, Copy, Check } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Textarea } from '@/client/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface CharacterStats {
  name: string;
  race: string;
  class: string;
  level: number;
  stats: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  backstory: string;
  personality: string[];
  skills: string[];
  equipment: string[];
}

const GENRES = ['Fantasy', 'Sci-Fi', 'Post-Apocalyptic', 'Cyberpunk', 'Steampunk'];

const SAMPLE_CHARACTER: CharacterStats = {
  name: 'Lyra Shadowmend',
  race: 'Half-Elf',
  class: 'Arcane Trickster',
  level: 1,
  stats: {
    strength: 8,
    dexterity: 16,
    constitution: 12,
    intelligence: 14,
    wisdom: 10,
    charisma: 15,
  },
  backstory: 'Once a street orphan in the city of Valdris, Lyra discovered her innate magical abilities while picking the pocket of a traveling wizard. Rather than punish her, he saw potential and taught her to blend arcane arts with her natural stealth.',
  personality: ['Quick-witted and sarcastic', 'Fiercely loyal to friends', 'Distrustful of authority'],
  skills: ['Sleight of Hand', 'Arcana', 'Deception'],
  equipment: ['Enchanted lockpicks', 'Cloak of Minor Invisibility', 'Spellbook disguised as diary'],
};

export function CharacterCreatorExample() {
  const [genre, setGenre] = useState('Fantasy');
  const [concept, setConcept] = useState('');
  const [character, setCharacter] = useState<CharacterStats | null>(SAMPLE_CHARACTER);
  const [isExample, setIsExample] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const generateMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      try {
        // Extract JSON from the response
        const jsonMatch = data.content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0]);
          setCharacter(parsed);
          setIsExample(false);
          setError(null);
        } else {
          setError('Failed to parse character data. Try again.');
        }
      } catch {
        setError('Failed to parse character data. Try again.');
      }
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleGenerate = () => {
    setError(null);
    const prompt = `Generate a unique ${genre} RPG character${concept ? ` based on this concept: "${concept}"` : ''}.

Return ONLY a valid JSON object with this exact structure:
{
  "name": "Character's full name",
  "race": "Character's race/species",
  "class": "Character's class/profession",
  "level": 1,
  "stats": {
    "strength": 10,
    "dexterity": 10,
    "constitution": 10,
    "intelligence": 10,
    "wisdom": 10,
    "charisma": 10
  },
  "backstory": "A compelling 2-3 sentence backstory",
  "personality": ["trait1", "trait2", "trait3"],
  "skills": ["skill1", "skill2", "skill3"],
  "equipment": ["item1", "item2", "item3"]
}

Make the stats vary between 8-18 based on the character concept. Be creative and unique!`;

    generateMutation.mutate({
      model: 'openai/gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
    });
  };

  const handleRandomize = () => {
    const concepts = [
      'A reformed villain seeking redemption',
      'A scholar who accidentally discovered dark magic',
      'A bounty hunter with a strict moral code',
      'A healer haunted by those they couldn\'t save',
      'A trickster with a heart of gold',
      'A warrior poet from a destroyed homeland',
    ];
    setConcept(concepts[Math.floor(Math.random() * concepts.length)]);
  };

  const handleCopy = () => {
    if (!character) return;
    navigator.clipboard.writeText(JSON.stringify(character, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const StatBar = ({ label, value }: { label: string; value: number }) => (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="uppercase text-muted-foreground">{label.slice(0, 3)}</span>
        <span className="font-mono">{value}</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((value - 3) / 15) * 100}%` }}
        />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Character Creator</CardTitle>
          <CardDescription>
            Generate RPG characters with AI-generated stats, backstories, and personalities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Genre Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Genre</label>
            <div className="flex flex-wrap gap-2">
              {GENRES.map((g) => (
                <button
                  key={g}
                  onClick={() => setGenre(g)}
                  className={`text-xs px-3 py-1.5 rounded-full transition-colors ${
                    genre === g
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Concept Input */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Character Concept (Optional)</label>
              <Button variant="ghost" size="sm" onClick={handleRandomize}>
                <Dices className="h-3 w-3 mr-1" />
                Random
              </Button>
            </div>
            <Textarea
              value={concept}
              onChange={(e) => setConcept(e.target.value)}
              placeholder="Describe your character concept... (e.g., 'A cunning thief with a mysterious past')"
              rows={2}
            />
          </div>

          {/* Generate Button */}
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="w-full"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Creating Character...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4 mr-2" />
                Generate Character
              </>
            )}
          </Button>

          {/* Error Display */}
          {error && (
            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Character Display */}
          {character && (
            <div className={`border rounded-md p-4 space-y-4 ${isExample ? 'border-dashed border-muted-foreground/50' : ''}`}>
              {isExample && (
                <div className="flex items-center justify-center">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    Example Output Preview
                  </span>
                </div>
              )}
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold">{character.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    Level {character.level} {character.race} {character.class}
                  </p>
                </div>
                <Button variant="ghost" size="sm" onClick={handleCopy}>
                  {copied ? (
                    <Check className="h-4 w-4 text-green-500" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-3">
                <StatBar label="Strength" value={character.stats.strength} />
                <StatBar label="Dexterity" value={character.stats.dexterity} />
                <StatBar label="Constitution" value={character.stats.constitution} />
                <StatBar label="Intelligence" value={character.stats.intelligence} />
                <StatBar label="Wisdom" value={character.stats.wisdom} />
                <StatBar label="Charisma" value={character.stats.charisma} />
              </div>

              {/* Backstory */}
              <div className="space-y-1">
                <h4 className="text-sm font-medium">Backstory</h4>
                <p className="text-sm text-muted-foreground">{character.backstory}</p>
              </div>

              {/* Traits */}
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Personality</h4>
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {character.personality.map((trait, i) => (
                      <li key={i}>• {trait}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Skills</h4>
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {character.skills.map((skill, i) => (
                      <li key={i}>• {skill}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-medium">Equipment</h4>
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {character.equipment.map((item, i) => (
                      <li key={i}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Structured Output</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Request structured JSON output from the model
const prompt = \`Generate a character. Return ONLY valid JSON:
{
  "name": "string",
  "stats": { "strength": number, ... },
  "backstory": "string"
}\`;

const response = await openrouter.chat({
  model: 'openai/gpt-4o-mini',
  messages: [{ role: 'user', content: prompt }],
});

// Parse the JSON from the response
const jsonMatch = response.content.match(/\\{[\\s\\S]*\\}/);
const character = JSON.parse(jsonMatch[0]);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
