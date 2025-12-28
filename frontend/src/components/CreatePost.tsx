import { useState } from 'react';
import { Image, Video, Smile, MapPin } from 'lucide-react';
import { currentUser } from '@/data/dummyData';

interface CreatePostProps {
  onPost?: (content: string) => void;
}

const CreatePost = ({ onPost }: CreatePostProps) => {
  const [content, setContent] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = () => {
    if (content.trim() && onPost) {
      onPost(content);
      setContent('');
      setIsFocused(false);
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-card p-4 animate-fade-in">
      <div className="flex gap-3">
        <img
          src={currentUser.avatar}
          alt={currentUser.name}
          className="w-10 h-10 rounded-full bg-secondary flex-shrink-0"
        />
        <div className="flex-1">
          <textarea
            placeholder="What's on your mind?"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onFocus={() => setIsFocused(true)}
            className={`w-full bg-secondary rounded-xl px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none transition-all duration-200 ${
              isFocused ? 'min-h-[100px]' : 'min-h-[44px]'
            }`}
          />
        </div>
      </div>

      {/* Divider */}
      <div className="my-3 border-t border-border" />

      {/* Action Buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors duration-200">
            <Image className="w-5 h-5 text-cse-green" />
            <span className="text-sm text-muted-foreground hidden sm:inline">Photo</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors duration-200">
            <Video className="w-5 h-5 text-cse-red" />
            <span className="text-sm text-muted-foreground hidden sm:inline">Video</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors duration-200">
            <Smile className="w-5 h-5 text-cse-orange" />
            <span className="text-sm text-muted-foreground hidden sm:inline">Feeling</span>
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-secondary transition-colors duration-200">
            <MapPin className="w-5 h-5 text-cse-purple" />
            <span className="text-sm text-muted-foreground hidden sm:inline">Location</span>
          </button>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!content.trim()}
          className="px-6 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Post
        </button>
      </div>
    </div>
  );
};

export default CreatePost;
