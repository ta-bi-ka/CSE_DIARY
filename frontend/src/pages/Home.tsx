import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import LeftSidebar from '@/components/LeftSidebar';
import RightSidebar from '@/components/RightSidebar';
import MobileNav from '@/components/MobileNav';
import CreatePost from '@/components/CreatePost';
import PostCard from '@/components/PostCard';
import { posts as initialPosts, currentUser, type Post } from '@/data/dummyData';
import { postsAPI } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

const Home = () => {
  const navigate = useNavigate();
  const { token, isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check if user is authenticated, redirect if not
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  // Fetch posts from API
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true);
        const response = await postsAPI.getPosts(1, 10, token || undefined);
        // Backend returns { success, message, data: { posts, pagination } }
        if (response.success) {
          const postsData = response?.data?.data?.posts || response?.data?.posts || response?.data?.data || [];
          setPosts(postsData);
        }
      } catch (err: any) {
        console.error('Failed to fetch posts:', err);
        // Fall back to dummy data on error
        setPosts(initialPosts);
      } finally {
        setLoading(false);
      }
    };

    // Only fetch if we have a token
    if (token) {
      fetchPosts();
    }
  }, [token]);

  const handleNewPost = async (content: string) => {
    if (!token) return;

    try {
      // Try to create post via API
      const response = await postsAPI.createPost(content, 'public', undefined, token);
      if (response.success) {
        // Backend returns { success, message, data: { post } }
        const newPost = response?.data?.data?.post || response?.data?.post || response?.data?.data || response?.data;
        // Add new post to the beginning of the list
        setPosts([newPost, ...posts]);
      }
    } catch (err) {
      console.error('Failed to create post:', err);
      // Fall back to local state update
      const newPost: Post = {
        id: `new-${Date.now()}`,
        author: currentUser,
        content,
        timestamp: 'Just now',
        likes: 0,
        loves: 0,
        supports: 0,
        comments: [],
        userReaction: null,
      };
      setPosts([newPost, ...posts]);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <LeftSidebar />
      <RightSidebar />
      
      {/* Main Content */}
      <main className="pt-14 pb-20 lg:pb-6 lg:pl-[280px] xl:pr-[280px]">
        <div className="max-w-2xl mx-auto px-4 py-6">
          {/* Stories / Quick Actions */}
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-thin mb-4">
            {['Create Story', 'Events', 'Notices', 'Resources'].map((item, index) => (
              <div
                key={item}
                className={`flex-shrink-0 w-28 h-40 rounded-xl flex flex-col items-center justify-end p-3 cursor-pointer transition-all duration-200 hover:scale-105 ${
                  index === 0
                    ? 'bg-gradient-to-b from-primary/20 to-primary/40 border-2 border-dashed border-primary/50'
                    : 'bg-gradient-to-b from-secondary to-muted'
                }`}
              >
                {index === 0 && (
                  <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl mb-2">
                    +
                  </div>
                )}
                <span className="text-xs font-medium text-foreground text-center">{item}</span>
              </div>
            ))}
          </div>

          {/* Create Post */}
          <div className="mb-6">
            <CreatePost onPost={handleNewPost} />
          </div>

          {/* Feed */}
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>

          {/* End of Feed */}
          <div className="text-center py-8">
            <p className="text-muted-foreground text-sm">You're all caught up! 🎉</p>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default Home;
