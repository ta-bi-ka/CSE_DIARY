import { useState } from 'react';
import { ThumbsUp, Heart, Star, MessageCircle, Share2, MoreHorizontal, Send } from 'lucide-react';
import type { Post } from '@/data/dummyData';

interface PostCardProps {
  post: Post;
}

const PostCard = ({ post }: PostCardProps) => {
  const [reaction, setReaction] = useState<'like' | 'love' | 'support' | null>(post.userReaction || null);
  const [showComments, setShowComments] = useState(false);
  const [likes, setLikes] = useState(post.likes);
  const [loves, setLoves] = useState(post.loves);
  const [supports, setSupports] = useState(post.supports);
  const [newComment, setNewComment] = useState('');

  const handleReaction = (type: 'like' | 'love' | 'support') => {
    if (reaction === type) {
      // Remove reaction
      setReaction(null);
      if (type === 'like') setLikes(l => l - 1);
      if (type === 'love') setLoves(l => l - 1);
      if (type === 'support') setSupports(s => s - 1);
    } else {
      // Remove old reaction if exists
      if (reaction === 'like') setLikes(l => l - 1);
      if (reaction === 'love') setLoves(l => l - 1);
      if (reaction === 'support') setSupports(s => s - 1);
      // Add new reaction
      setReaction(type);
      if (type === 'like') setLikes(l => l + 1);
      if (type === 'love') setLoves(l => l + 1);
      if (type === 'support') setSupports(s => s + 1);
    }
  };

  const totalReactions = likes + loves + supports;

  return (
    <article className="bg-card rounded-xl shadow-card overflow-hidden animate-fade-in">
      {/* Post Header */}
      <div className="p-4 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            className="w-10 h-10 rounded-full bg-secondary"
          />
          <div>
            <h3 className="font-semibold text-foreground hover:underline cursor-pointer">
              {post.author.name}
            </h3>
            <p className="text-xs text-muted-foreground">
              {post.author.studentId} • {post.timestamp}
            </p>
          </div>
        </div>
        <button className="w-8 h-8 rounded-full hover:bg-secondary flex items-center justify-center transition-colors duration-200">
          <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>

      {/* Post Content */}
      <div className="px-4 pb-3">
        <p className="text-foreground leading-relaxed whitespace-pre-wrap">{post.content}</p>
      </div>

      {/* Reactions Count */}
      {totalReactions > 0 && (
        <div className="px-4 pb-2 flex items-center gap-2">
          <div className="flex -space-x-1">
            {likes > 0 && (
              <span className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                <ThumbsUp className="w-3 h-3 text-primary-foreground" />
              </span>
            )}
            {loves > 0 && (
              <span className="w-5 h-5 rounded-full bg-cse-red flex items-center justify-center">
                <Heart className="w-3 h-3 text-primary-foreground" />
              </span>
            )}
            {supports > 0 && (
              <span className="w-5 h-5 rounded-full bg-cse-orange flex items-center justify-center">
                <Star className="w-3 h-3 text-primary-foreground" />
              </span>
            )}
          </div>
          <span className="text-sm text-muted-foreground">{totalReactions}</span>
          {post.comments.length > 0 && (
            <span className="text-sm text-muted-foreground ml-auto">
              {post.comments.length} comments
            </span>
          )}
        </div>
      )}

      {/* Divider */}
      <div className="mx-4 border-t border-border" />

      {/* Action Buttons */}
      <div className="p-2 flex items-center justify-around">
        <button
          onClick={() => handleReaction('like')}
          className={`reaction-btn flex-1 justify-center ${reaction === 'like' ? 'reaction-btn-active' : ''}`}
        >
          <ThumbsUp className={`w-5 h-5 ${reaction === 'like' ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">Like</span>
        </button>
        <button
          onClick={() => handleReaction('love')}
          className={`reaction-btn flex-1 justify-center ${reaction === 'love' ? 'text-cse-red bg-cse-red/10' : ''}`}
        >
          <Heart className={`w-5 h-5 ${reaction === 'love' ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">Love</span>
        </button>
        <button
          onClick={() => handleReaction('support')}
          className={`reaction-btn flex-1 justify-center ${reaction === 'support' ? 'text-cse-orange bg-cse-orange/10' : ''}`}
        >
          <Star className={`w-5 h-5 ${reaction === 'support' ? 'fill-current' : ''}`} />
          <span className="text-sm font-medium">Support</span>
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className="reaction-btn flex-1 justify-center"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-sm font-medium">Comment</span>
        </button>
        <button className="reaction-btn flex-1 justify-center">
          <Share2 className="w-5 h-5" />
          <span className="text-sm font-medium hidden sm:inline">Share</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="border-t border-border">
          {/* Existing Comments */}
          <div className="p-4 space-y-4">
            {post.comments.map((comment) => (
              <div key={comment.id} className="flex gap-3">
                <img
                  src={comment.author.avatar}
                  alt={comment.author.name}
                  className="w-8 h-8 rounded-full bg-secondary flex-shrink-0"
                />
                <div className="flex-1">
                  <div className="bg-secondary rounded-xl px-3 py-2">
                    <p className="font-semibold text-sm text-foreground">{comment.author.name}</p>
                    <p className="text-sm text-foreground">{comment.content}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 pl-3">{comment.timestamp}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Add Comment */}
          <div className="p-4 pt-0 flex gap-3">
            <img
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=atik"
              alt="Your avatar"
              className="w-8 h-8 rounded-full bg-secondary flex-shrink-0"
            />
            <div className="flex-1 flex items-center gap-2 bg-secondary rounded-full px-4">
              <input
                type="text"
                placeholder="Write a comment..."
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="flex-1 py-2 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button 
                className="text-primary hover:text-primary/80 transition-colors duration-200 disabled:opacity-50"
                disabled={!newComment.trim()}
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default PostCard;
