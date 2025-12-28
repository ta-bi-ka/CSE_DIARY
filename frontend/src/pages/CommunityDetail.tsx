import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Users, Settings, Share2, Plus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import MobileNav from '@/components/MobileNav';
import CreatePost from '@/components/CreatePost';
import PostCard from '@/components/PostCard';
import { communities } from '@/data/dummyData';

const CommunityDetail = () => {
  const { id } = useParams();
  const community = communities.find(c => c.id === id);

  if (!community) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Community not found</h1>
          <Link to="/communities" className="text-primary hover:underline">
            Back to Communities
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-14 pb-20 lg:pb-6">
        {/* Cover Section */}
        <div className="h-48 md:h-64 bg-gradient-to-r from-primary to-cse-purple relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
          
          {/* Back Button */}
          <Link
            to="/communities"
            className="absolute top-4 left-4 flex items-center gap-2 px-3 py-2 bg-card/20 backdrop-blur-sm rounded-lg text-primary-foreground hover:bg-card/30 transition-colors duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm font-medium">Back</span>
          </Link>
        </div>

        {/* Community Info */}
        <div className="max-w-4xl mx-auto px-4 -mt-16 relative z-10">
          <div className="bg-card rounded-xl shadow-card p-6 mb-6">
            <div className="flex flex-col md:flex-row md:items-end gap-4">
              {/* Logo */}
              <div className="w-24 h-24 rounded-xl bg-card shadow-lg flex items-center justify-center border-4 border-card -mt-16">
                <span className="text-4xl font-bold text-primary">{community.batch.slice(2)}</span>
              </div>

              {/* Info */}
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-foreground mb-1">{community.name}</h1>
                <p className="text-muted-foreground mb-2">{community.description}</p>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Users className="w-4 h-4" />
                  <span>{community.memberCount} members</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-200 flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Join
                </button>
                <button className="w-10 h-10 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center transition-colors duration-200">
                  <Share2 className="w-5 h-5 text-foreground" />
                </button>
                <button className="w-10 h-10 rounded-lg bg-secondary hover:bg-secondary/80 flex items-center justify-center transition-colors duration-200">
                  <Settings className="w-5 h-5 text-foreground" />
                </button>
              </div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-4">
              <CreatePost />
              
              {community.posts.length > 0 ? (
                community.posts.map(post => (
                  <PostCard key={post.id} post={post} />
                ))
              ) : (
                <div className="bg-card rounded-xl shadow-card p-8 text-center">
                  <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              {/* About */}
              <div className="bg-card rounded-xl shadow-card p-4">
                <h3 className="font-semibold text-foreground mb-3">About</h3>
                <p className="text-sm text-muted-foreground">{community.description}</p>
              </div>

              {/* Members */}
              <div className="bg-card rounded-xl shadow-card p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-foreground">Members</h3>
                  <span className="text-sm text-muted-foreground">{community.memberCount}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {community.members.slice(0, 8).map(member => (
                    <img
                      key={member.id}
                      src={member.avatar}
                      alt={member.name}
                      title={member.name}
                      className="w-10 h-10 rounded-full bg-secondary hover:ring-2 hover:ring-primary transition-all duration-200 cursor-pointer"
                    />
                  ))}
                  {community.memberCount > 8 && (
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-xs font-medium text-muted-foreground">
                      +{community.memberCount - 8}
                    </div>
                  )}
                </div>
              </div>

              {/* Rules */}
              <div className="bg-card rounded-xl shadow-card p-4">
                <h3 className="font-semibold text-foreground mb-3">Community Rules</h3>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-medium">1.</span>
                    Be respectful to all members
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-medium">2.</span>
                    No spam or self-promotion
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-medium">3.</span>
                    Keep discussions relevant to CSE
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-primary font-medium">4.</span>
                    Help fellow students when possible
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default CommunityDetail;
