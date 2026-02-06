import { useState } from 'react';
import { Heart, MessageCircle, Share, Loader2 } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Post {
  id: number;
  content: string;
  likes: number;
  liked: boolean;
}

// Simulate API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function OptimisticExample() {
  const [posts, setPosts] = useState<Post[]>([
    { id: 1, content: 'Just shipped a new feature! 🚀', likes: 42, liked: false },
    { id: 2, content: 'Working on something exciting...', likes: 18, liked: true },
    { id: 3, content: 'Coffee + code = productivity ☕', likes: 156, liked: false },
  ]);
  const [pendingLikes, setPendingLikes] = useState<Set<number>>(new Set());
  const [showSlowMode, setShowSlowMode] = useState(false);

  const handleLike = async (postId: number) => {
    // Get current state
    const post = posts.find((p) => p.id === postId);
    if (!post) return;

    // 1. Optimistically update UI immediately
    setPosts((current) =>
      current.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p
      )
    );

    // Mark as pending
    setPendingLikes((current) => new Set(current).add(postId));

    try {
      // 2. Send request to server (simulated)
      await delay(showSlowMode ? 2000 : 500);

      // Simulate random failure (10% chance)
      if (Math.random() < 0.1) {
        throw new Error('Network error');
      }

      // 3. Success - request completed
      console.log(`Like toggled for post ${postId}`);
    } catch (error) {
      // 4. Rollback on failure
      setPosts((current) =>
        current.map((p) =>
          p.id === postId
            ? { ...p, liked: post.liked, likes: post.likes }
            : p
        )
      );
      console.error('Failed to toggle like, rolled back');
    } finally {
      // Remove pending state
      setPendingLikes((current) => {
        const next = new Set(current);
        next.delete(postId);
        return next;
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Optimistic Updates</CardTitle>
          <CardDescription>
            Update the UI immediately, then sync with the server. Rollback on failure.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Settings */}
          <div className="flex items-center gap-4 p-3 bg-muted rounded-md">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showSlowMode}
                onChange={(e) => setShowSlowMode(e.target.checked)}
                className="rounded"
              />
              Slow mode (2s delay)
            </label>
            <span className="text-xs text-muted-foreground">
              10% chance of simulated failure
            </span>
          </div>

          {/* Posts */}
          <div className="space-y-4">
            {posts.map((post) => (
              <div key={post.id} className="border rounded-lg p-4">
                <p className="mb-4">{post.content}</p>
                <div className="flex items-center gap-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleLike(post.id)}
                    className={`gap-2 ${post.liked ? 'text-red-500' : ''}`}
                    disabled={pendingLikes.has(post.id)}
                  >
                    {pendingLikes.has(post.id) ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Heart className={`h-4 w-4 ${post.liked ? 'fill-current' : ''}`} />
                    )}
                    {post.likes}
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <MessageCircle className="h-4 w-4" />
                    Reply
                  </Button>
                  <Button variant="ghost" size="sm" className="gap-2">
                    <Share className="h-4 w-4" />
                    Share
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* How It Works */}
          <div className="border-t pt-4">
            <h4 className="font-medium mb-2">How Optimistic Updates Work</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>User clicks like → UI updates <strong>immediately</strong></li>
              <li>Request sent to server in background</li>
              <li>If success → done, state is already correct</li>
              <li>If failure → <strong>rollback</strong> to previous state</li>
            </ol>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: tRPC Optimistic Updates</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`const likeMutation = trpc.post.like.useMutation({
  onMutate: async ({ postId }) => {
    // Cancel outgoing refetches
    await utils.post.list.cancel();

    // Snapshot previous value
    const previous = utils.post.list.getData();

    // Optimistically update
    utils.post.list.setData(undefined, (old) =>
      old?.map((post) =>
        post.id === postId
          ? { ...post, liked: !post.liked, likes: post.liked ? post.likes - 1 : post.likes + 1 }
          : post
      )
    );

    return { previous };
  },
  onError: (err, variables, context) => {
    // Rollback on error
    if (context?.previous) {
      utils.post.list.setData(undefined, context.previous);
    }
  },
  onSettled: () => {
    // Refetch after mutation
    utils.post.list.invalidate();
  },
});`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
