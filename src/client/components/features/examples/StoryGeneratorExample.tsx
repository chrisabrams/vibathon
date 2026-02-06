import { useState } from 'react';
import { BookOpen, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import { trpc } from '@/client/lib/trpc';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface StoryNode {
  text: string;
  choices: string[];
}

const STORY_STARTS = [
  {
    title: 'The Enchanted Forest',
    setting: 'A mysterious forest where magic flows through every leaf and creature. You are a young apprentice who has wandered too far from the path.',
  },
  {
    title: 'Space Station Omega',
    setting: 'A derelict space station at the edge of known space. You are a salvage operator who just discovered the station isn\'t as abandoned as records suggest.',
  },
  {
    title: 'The Last Kingdom',
    setting: 'A medieval kingdom on the brink of war. You are a messenger carrying a secret that could change the fate of nations.',
  },
];

export function StoryGeneratorExample() {
  const [selectedStart, setSelectedStart] = useState(STORY_STARTS[0]);
  const [storyHistory, setStoryHistory] = useState<StoryNode[]>([]);
  const [currentNode, setCurrentNode] = useState<StoryNode | null>(null);
  const [isStarted, setIsStarted] = useState(false);

  const storyMutation = trpc.ai.chat.useMutation({
    onSuccess: (data) => {
      try {
        // Parse the response
        const lines = data.content.split('\n').filter((l: string) => l.trim());
        const textLines: string[] = [];
        const choices: string[] = [];
        let inChoices = false;

        for (const line of lines) {
          if (line.match(/^[A-D]\)/i) || line.match(/^\d\)/)) {
            inChoices = true;
            choices.push(line.replace(/^[A-D\d]\)\s*/i, ''));
          } else if (!inChoices) {
            textLines.push(line);
          }
        }

        // Ensure we have at least 2 choices
        if (choices.length < 2) {
          choices.push('Continue forward', 'Look around carefully');
        }

        const node: StoryNode = {
          text: textLines.join('\n\n') || data.content,
          choices: choices.slice(0, 4), // Max 4 choices
        };

        setCurrentNode(node);
      } catch {
        setCurrentNode({
          text: data.content,
          choices: ['Continue forward', 'Look around'],
        });
      }
    },
  });

  const handleStart = () => {
    setIsStarted(true);
    setStoryHistory([]);

    const prompt = `You are an interactive fiction narrator. Setting: ${selectedStart.setting}

Write the opening scene (2-3 paragraphs) that draws the reader in with vivid sensory details.

End with exactly 3 choices for what the player can do next. Format choices as:
A) First choice
B) Second choice
C) Third choice

Be descriptive but concise. Create tension and intrigue.`;

    storyMutation.mutate({
      model: 'google/gemini-2.0-flash-001',
      messages: [{ role: 'user', content: prompt }],
    });
  };

  const handleChoice = (choice: string) => {
    if (!currentNode) return;

    // Save current node to history
    setStoryHistory((prev) => [...prev, currentNode]);

    // Build conversation history for context
    const historyContext = storyHistory
      .map((node) => `Story: ${node.text.slice(0, 200)}...`)
      .join('\n');

    const prompt = `Continue the interactive story. The player chose: "${choice}"

Previous context:
${historyContext}
Current scene: ${currentNode.text.slice(0, 300)}...

Write the next scene (2-3 paragraphs) that naturally follows from their choice. Include consequences of their decision.

End with exactly 3 new choices. Format as:
A) First choice
B) Second choice
C) Third choice

Maintain the tone and increase dramatic tension.`;

    storyMutation.mutate({
      model: 'google/gemini-2.0-flash-001',
      messages: [{ role: 'user', content: prompt }],
    });
  };

  const handleReset = () => {
    setIsStarted(false);
    setCurrentNode(null);
    setStoryHistory([]);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Story Generator</CardTitle>
          <CardDescription>
            Interactive fiction with AI-generated branching narratives
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isStarted ? (
            <>
              {/* Story Selection */}
              <div className="space-y-3">
                <label className="text-sm font-medium">Choose Your Adventure</label>
                <div className="grid gap-3">
                  {STORY_STARTS.map((start) => (
                    <button
                      key={start.title}
                      onClick={() => setSelectedStart(start)}
                      className={`text-left p-4 rounded-md border transition-colors ${
                        selectedStart.title === start.title
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <h4 className="font-medium">{start.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {start.setting.slice(0, 100)}...
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Start Button */}
              <Button onClick={handleStart} className="w-full">
                <Sparkles className="h-4 w-4 mr-2" />
                Begin Adventure
              </Button>
            </>
          ) : (
            <>
              {/* Story Display */}
              <div className="space-y-4">
                {/* Title Bar */}
                <div className="flex items-center justify-between pb-2 border-b">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    <span className="font-medium">{selectedStart.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      Scene {storyHistory.length + 1}
                    </span>
                    <Button variant="ghost" size="sm" onClick={handleReset}>
                      <RotateCcw className="h-3 w-3 mr-1" />
                      Restart
                    </Button>
                  </div>
                </div>

                {/* Story Text */}
                <div className="min-h-[200px] p-4 bg-muted/30 rounded-md">
                  {storyMutation.isPending ? (
                    <div className="flex flex-col items-center justify-center h-48 text-muted-foreground">
                      <Loader2 className="h-8 w-8 animate-spin mb-2" />
                      <p className="text-sm">The story unfolds...</p>
                    </div>
                  ) : currentNode ? (
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      {currentNode.text.split('\n\n').map((para, i) => (
                        <p key={i} className="mb-3 last:mb-0 leading-relaxed">
                          {para}
                        </p>
                      ))}
                    </div>
                  ) : null}
                </div>

                {/* Choices */}
                {currentNode && !storyMutation.isPending && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      What do you do?
                    </p>
                    <div className="grid gap-2">
                      {currentNode.choices.map((choice, i) => (
                        <Button
                          key={i}
                          variant="outline"
                          className="justify-start h-auto py-3 px-4 text-left"
                          onClick={() => handleChoice(choice)}
                        >
                          <span className="font-mono text-primary mr-2">
                            {String.fromCharCode(65 + i)})
                          </span>
                          {choice}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Error Display */}
                {storyMutation.isError && (
                  <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md">
                    <p className="text-sm text-destructive">
                      {storyMutation.error.message}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Interactive Fiction</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Build story context from history
const context = storyHistory
  .map(node => node.text.slice(0, 200))
  .join('\\n');

const prompt = \`Continue the story. Player chose: "\${choice}"

Previous: \${context}

Write the next scene (2-3 paragraphs).
End with 3 choices:
A) First choice
B) Second choice
C) Third choice\`;

const response = await openrouter.chat({
  model: 'google/gemini-2.0-flash-001',
  messages: [{ role: 'user', content: prompt }],
});

// Parse response into text and choices
const { text, choices } = parseStoryResponse(response);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
