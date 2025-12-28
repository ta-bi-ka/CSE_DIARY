import { Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import LeftSidebar from '@/components/LeftSidebar';
import MobileNav from '@/components/MobileNav';
import { communities } from '@/data/dummyData';

const Communities = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <LeftSidebar />

      <main className="pt-14 pb-20 lg:pb-6 lg:pl-[280px]">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Communities</h1>
            <p className="text-muted-foreground">Connect with your batchmates and explore CSE communities</p>
          </div>

          {/* Communities Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {communities.map((community, index) => (
              <Link
                key={community.id}
                to={`/communities/${community.id}`}
                className="group bg-card rounded-xl shadow-card overflow-hidden hover:shadow-card-hover transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Cover Image */}
                <div className="h-32 bg-gradient-to-r from-primary to-cse-purple relative overflow-hidden">
                  <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
                  <div className="absolute bottom-4 left-4">
                    <div className="w-16 h-16 rounded-xl bg-card shadow-lg flex items-center justify-center">
                      <span className="text-2xl font-bold text-primary">{community.batch.slice(2)}</span>
                    </div>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors duration-200">
                      {community.name}
                    </h2>
                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all duration-200" />
                  </div>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {community.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="w-4 h-4" />
                    <span>{community.memberCount} members</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Create Community CTA */}
          <div className="mt-8 p-6 bg-card rounded-xl shadow-card text-center">
            <h3 className="text-lg font-semibold text-foreground mb-2">Want to create a new community?</h3>
            <p className="text-muted-foreground mb-4">
              Start a study group, project team, or interest-based community
            </p>
            <button className="px-6 py-2.5 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-all duration-200">
              Create Community
            </button>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default Communities;
