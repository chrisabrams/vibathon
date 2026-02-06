import { useState } from 'react';
import { ThumbsUp, Heart, Laugh, Frown, Angry, PartyPopper, Plus } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Reaction {
  emoji: string;
  label: string;
  count: number;
  reacted: boolean;
}

interface Post {
  id: string;
  content: string;
  reactions: Reaction[];
}

const EMOJI_REACTIONS = [
  { emoji: '👍', label: 'Like' },
  { emoji: '❤️', label: 'Love' },
  { emoji: '😂', label: 'Haha' },
  { emoji: '😮', label: 'Wow' },
  { emoji: '😢', label: 'Sad' },
  { emoji: '😡', label: 'Angry' },
];

const ICON_REACTIONS = [
  { icon: ThumbsUp, label: 'Like', color: 'text-blue-500' },
  { icon: Heart, label: 'Love', color: 'text-red-500' },
  { icon: Laugh, label: 'Haha', color: 'text-yellow-500' },
  { icon: Frown, label: 'Sad', color: 'text-purple-500' },
  { icon: Angry, label: 'Angry', color: 'text-orange-500' },
  { icon: PartyPopper, label: 'Celebrate', color: 'text-green-500' },
];

export function ReactionsExample() {
  const [posts, setPosts] = useState<Post[]>([
    {
      id: '1',
      content: 'Just shipped a new feature! Really proud of how it turned out.',
      reactions: [
        { emoji: '👍', label: 'Like', count: 12, reacted: false },
        { emoji: '❤️', label: 'Love', count: 5, reacted: true },
        { emoji: '🎉', label: 'Celebrate', count: 8, reacted: false },
      ],
    },
    {
      id: '2',
      content: 'Working on some exciting new ideas for the hackathon!',
      reactions: [],
    },
  ]);

  const [showPicker, setShowPicker] = useState<string | null>(null);

  const toggleReaction = (postId: string, emoji: string, label: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;

        const existingIdx = post.reactions.findIndex((r) => r.emoji === emoji);
        if (existingIdx >= 0) {
          const updated = [...post.reactions];
          const reaction = updated[existingIdx];
          if (reaction.reacted) {
            reaction.count--;
            reaction.reacted = false;
            if (reaction.count === 0) {
              updated.splice(existingIdx, 1);
            }
          } else {
            reaction.count++;
            reaction.reacted = true;
          }
          return { ...post, reactions: updated };
        } else {
          return {
            ...post,
            reactions: [...post.reactions, { emoji, label, count: 1, reacted: true }],
          };
        }
      })
    );
    setShowPicker(null);
  };

  // Simple like button state
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(42);

  const handleLike = () => {
    setLiked(!liked);
    setLikeCount((prev) => (liked ? prev - 1 : prev + 1));
  };

  // Upvote/downvote state
  const [vote, setVote] = useState<'up' | 'down' | null>(null);
  const [score, setScore] = useState(156);

  const handleVote = (direction: 'up' | 'down') => {
    if (vote === direction) {
      setScore((prev) => (direction === 'up' ? prev - 1 : prev + 1));
      setVote(null);
    } else {
      if (vote === 'up') setScore((prev) => prev - 1);
      if (vote === 'down') setScore((prev) => prev + 1);
      setScore((prev) => (direction === 'up' ? prev + 1 : prev - 1));
      setVote(direction);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Reactions</CardTitle>
          <CardDescription>
            Social reaction patterns - likes, emoji reactions, upvotes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Simple Like Button */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Simple Like Button</h4>
            <div className="p-4 border rounded-md">
              <p className="text-sm mb-3">This is a sample post with a like button.</p>
              <Button
                variant={liked ? 'default' : 'outline'}
                size="sm"
                onClick={handleLike}
                className={liked ? 'text-white' : ''}
              >
                <Heart className={`h-4 w-4 mr-2 ${liked ? 'fill-current' : ''}`} />
                {liked ? 'Liked' : 'Like'} · {likeCount}
              </Button>
            </div>
          </div>

          {/* Upvote/Downvote */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Upvote/Downvote (Reddit Style)</h4>
            <div className="flex items-center gap-2 p-4 border rounded-md">
              <div className="flex flex-col items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-8 w-8 ${vote === 'up' ? 'text-orange-500' : ''}`}
                  onClick={() => handleVote('up')}
                >
                  <ThumbsUp className={`h-4 w-4 ${vote === 'up' ? 'fill-current' : ''}`} />
                </Button>
                <span className={`text-sm font-bold ${vote === 'up' ? 'text-orange-500' : vote === 'down' ? 'text-blue-500' : ''}`}>
                  {score}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className={`h-8 w-8 ${vote === 'down' ? 'text-blue-500' : ''}`}
                  onClick={() => handleVote('down')}
                >
                  <ThumbsUp className={`h-4 w-4 rotate-180 ${vote === 'down' ? 'fill-current' : ''}`} />
                </Button>
              </div>
              <div className="flex-1">
                <p className="font-medium">Sample Discussion Post</p>
                <p className="text-sm text-muted-foreground">What do you think about this feature?</p>
              </div>
            </div>
          </div>

          {/* Icon Reaction Bar */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Icon Reaction Bar</h4>
            <div className="p-4 border rounded-md">
              <p className="text-sm mb-3">Hover over icons to see labels.</p>
              <div className="flex gap-1">
                {ICON_REACTIONS.map((reaction) => (
                  <Button
                    key={reaction.label}
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9"
                    title={reaction.label}
                  >
                    <reaction.icon className={`h-5 w-5 ${reaction.color}`} />
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Facebook-style Reactions with Picker */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Emoji Reactions with Picker</h4>
            {posts.map((post) => (
              <div key={post.id} className="p-4 border rounded-md space-y-3">
                <p className="text-sm">{post.content}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Existing reactions */}
                  {post.reactions.map((reaction) => (
                    <Button
                      key={reaction.emoji}
                      variant={reaction.reacted ? 'default' : 'outline'}
                      size="sm"
                      className="h-7 px-2"
                      onClick={() => toggleReaction(post.id, reaction.emoji, reaction.label)}
                    >
                      <span className="mr-1">{reaction.emoji}</span>
                      <span className="text-xs">{reaction.count}</span>
                    </Button>
                  ))}

                  {/* Add reaction button */}
                  <div className="relative">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => setShowPicker(showPicker === post.id ? null : post.id)}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>

                    {/* Emoji picker */}
                    {showPicker === post.id && (
                      <div className="absolute bottom-full left-0 mb-2 p-2 bg-background border rounded-lg shadow-lg flex gap-1 z-10">
                        {EMOJI_REACTIONS.map((r) => (
                          <button
                            key={r.emoji}
                            className="p-1.5 hover:bg-muted rounded text-xl transition-transform hover:scale-125"
                            onClick={() => toggleReaction(post.id, r.emoji, r.label)}
                            title={r.label}
                          >
                            {r.emoji}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Reaction Summary */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Reaction Summary Display</h4>
            <div className="p-4 border rounded-md">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-1">
                  <span className="text-lg">👍</span>
                  <span className="text-lg">❤️</span>
                  <span className="text-lg">😂</span>
                </div>
                <span className="text-sm text-muted-foreground">
                  John, Sarah, and 24 others reacted
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Reaction System</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Simple like toggle
const [liked, setLiked] = useState(false);
const [count, setCount] = useState(42);

const handleLike = () => {
  setLiked(!liked);
  setCount(prev => liked ? prev - 1 : prev + 1);
};

// Multi-reaction system
interface Reaction {
  emoji: string;
  count: number;
  reacted: boolean;
}

const toggleReaction = (emoji: string) => {
  setReactions(prev => {
    const existing = prev.find(r => r.emoji === emoji);
    if (existing?.reacted) {
      // Remove reaction
      return prev.map(r =>
        r.emoji === emoji
          ? { ...r, count: r.count - 1, reacted: false }
          : r
      ).filter(r => r.count > 0);
    } else if (existing) {
      // Add to existing
      return prev.map(r =>
        r.emoji === emoji
          ? { ...r, count: r.count + 1, reacted: true }
          : r
      );
    } else {
      // New reaction
      return [...prev, { emoji, count: 1, reacted: true }];
    }
  });
};`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
