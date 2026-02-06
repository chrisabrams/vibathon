import { useState } from 'react';
import { MessageCircle, ThumbsUp, Reply, MoreHorizontal, Send, Trash2, Edit2 } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Comment {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: Date;
  likes: number;
  liked: boolean;
  replies: Comment[];
}

const generateAvatar = (name: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`;

const INITIAL_COMMENTS: Comment[] = [
  {
    id: '1',
    author: 'Alex Chen',
    avatar: generateAvatar('Alex Chen'),
    content: 'This is a great implementation! I love how clean the code is.',
    timestamp: new Date(Date.now() - 3600000 * 2),
    likes: 5,
    liked: false,
    replies: [
      {
        id: '1-1',
        author: 'Sarah Miller',
        avatar: generateAvatar('Sarah Miller'),
        content: 'Totally agree! The component structure is very intuitive.',
        timestamp: new Date(Date.now() - 3600000),
        likes: 2,
        liked: true,
        replies: [],
      },
    ],
  },
  {
    id: '2',
    author: 'Jordan Lee',
    avatar: generateAvatar('Jordan Lee'),
    content: 'Would it be possible to add dark mode support? That would be amazing!',
    timestamp: new Date(Date.now() - 7200000),
    likes: 8,
    liked: false,
    replies: [],
  },
];

function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

interface CommentItemProps {
  comment: Comment;
  onLike: (id: string) => void;
  onReply: (id: string, content: string) => void;
  onDelete: (id: string) => void;
  depth?: number;
}

function CommentItem({ comment, onLike, onReply, onDelete, depth = 0 }: CommentItemProps) {
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyContent, setReplyContent] = useState('');
  const [showMenu, setShowMenu] = useState(false);

  const handleReply = () => {
    if (replyContent.trim()) {
      onReply(comment.id, replyContent);
      setReplyContent('');
      setShowReplyInput(false);
    }
  };

  return (
    <div className={`${depth > 0 ? 'ml-8 border-l-2 border-muted pl-4' : ''}`}>
      <div className="flex gap-3">
        <img
          src={comment.avatar}
          alt={comment.author}
          className="h-8 w-8 rounded-full bg-muted"
        />
        <div className="flex-1 min-w-0">
          <div className="bg-muted/30 rounded-lg p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-medium text-sm">{comment.author}</span>
              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={() => setShowMenu(!showMenu)}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
                {showMenu && (
                  <div className="absolute right-0 top-full mt-1 bg-background border rounded-md shadow-lg py-1 z-10">
                    <button className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted w-full">
                      <Edit2 className="h-3 w-3" />
                      Edit
                    </button>
                    <button
                      className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted w-full text-destructive"
                      onClick={() => {
                        onDelete(comment.id);
                        setShowMenu(false);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
            <p className="text-sm mt-1">{comment.content}</p>
          </div>

          <div className="flex items-center gap-4 mt-1 ml-1">
            <button
              className={`text-xs flex items-center gap-1 ${comment.liked ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => onLike(comment.id)}
            >
              <ThumbsUp className={`h-3 w-3 ${comment.liked ? 'fill-current' : ''}`} />
              {comment.likes > 0 && comment.likes}
            </button>
            {depth < 2 && (
              <button
                className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
                onClick={() => setShowReplyInput(!showReplyInput)}
              >
                <Reply className="h-3 w-3" />
                Reply
              </button>
            )}
            <span className="text-xs text-muted-foreground">
              {formatTimeAgo(comment.timestamp)}
            </span>
          </div>

          {/* Reply Input */}
          {showReplyInput && (
            <div className="flex gap-2 mt-2">
              <input
                type="text"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="flex-1 text-sm bg-muted/30 border rounded-md px-3 py-1.5"
                onKeyDown={(e) => e.key === 'Enter' && handleReply()}
              />
              <Button size="sm" onClick={handleReply} disabled={!replyContent.trim()}>
                <Send className="h-3 w-3" />
              </Button>
            </div>
          )}

          {/* Nested Replies */}
          {comment.replies.length > 0 && (
            <div className="mt-3 space-y-3">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  onLike={onLike}
                  onReply={onReply}
                  onDelete={onDelete}
                  depth={depth + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommentsExample() {
  const [comments, setComments] = useState<Comment[]>(INITIAL_COMMENTS);
  const [newComment, setNewComment] = useState('');

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: crypto.randomUUID(),
      author: 'You',
      avatar: generateAvatar('You'),
      content: newComment,
      timestamp: new Date(),
      likes: 0,
      liked: false,
      replies: [],
    };

    setComments([comment, ...comments]);
    setNewComment('');
  };

  const handleLike = (id: string) => {
    const updateLikes = (comments: Comment[]): Comment[] =>
      comments.map((c) => {
        if (c.id === id) {
          return {
            ...c,
            likes: c.liked ? c.likes - 1 : c.likes + 1,
            liked: !c.liked,
          };
        }
        return { ...c, replies: updateLikes(c.replies) };
      });

    setComments(updateLikes(comments));
  };

  const handleReply = (parentId: string, content: string) => {
    const reply: Comment = {
      id: crypto.randomUUID(),
      author: 'You',
      avatar: generateAvatar('You'),
      content,
      timestamp: new Date(),
      likes: 0,
      liked: false,
      replies: [],
    };

    const addReply = (comments: Comment[]): Comment[] =>
      comments.map((c) => {
        if (c.id === parentId) {
          return { ...c, replies: [...c.replies, reply] };
        }
        return { ...c, replies: addReply(c.replies) };
      });

    setComments(addReply(comments));
  };

  const handleDelete = (id: string) => {
    const removeComment = (comments: Comment[]): Comment[] =>
      comments
        .filter((c) => c.id !== id)
        .map((c) => ({ ...c, replies: removeComment(c.replies) }));

    setComments(removeComment(comments));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Comments</CardTitle>
          <CardDescription>
            Threaded comments with replies, likes, and actions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Comment Input */}
          <div className="flex gap-3">
            <img
              src={generateAvatar('You')}
              alt="You"
              className="h-8 w-8 rounded-full bg-muted"
            />
            <div className="flex-1 flex gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Write a comment..."
                className="flex-1 bg-muted/30 border rounded-md px-3 py-2 text-sm"
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
              />
              <Button onClick={handleAddComment} disabled={!newComment.trim()}>
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Comments List */}
          <div className="space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-50" />
                <p>No comments yet. Be the first to comment!</p>
              </div>
            ) : (
              comments.map((comment) => (
                <CommentItem
                  key={comment.id}
                  comment={comment}
                  onLike={handleLike}
                  onReply={handleReply}
                  onDelete={handleDelete}
                />
              ))
            )}
          </div>

          {/* Comment Count */}
          <div className="pt-4 border-t text-sm text-muted-foreground">
            {comments.length} comment{comments.length !== 1 ? 's' : ''}
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Threaded Comments</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: Date;
  likes: number;
  replies: Comment[];
}

// Recursive component for nested comments
function CommentItem({ comment, depth = 0 }) {
  return (
    <div className={depth > 0 ? 'ml-8 border-l pl-4' : ''}>
      <div className="flex gap-3">
        <Avatar src={comment.avatar} />
        <div>
          <p className="font-medium">{comment.author}</p>
          <p>{comment.content}</p>
          <div className="flex gap-4 text-sm">
            <button onClick={() => onLike(comment.id)}>
              Like ({comment.likes})
            </button>
            {depth < 2 && (
              <button onClick={() => setShowReply(true)}>
                Reply
              </button>
            )}
          </div>
          {/* Nested replies */}
          {comment.replies.map(reply => (
            <CommentItem
              key={reply.id}
              comment={reply}
              depth={depth + 1}
            />
          ))}
        </div>
      </div>
    </div>
  );
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}
