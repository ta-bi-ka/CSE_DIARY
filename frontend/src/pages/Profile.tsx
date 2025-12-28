import Navbar from '@/components/Navbar';
import LeftSidebar from '@/components/LeftSidebar';
import MobileNav from '@/components/MobileNav';
import { currentUser } from '@/data/dummyData';
import { Camera, Mail, GraduationCap, Calendar, MapPin, Link as LinkIcon, Edit3 } from 'lucide-react';

const Profile = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <LeftSidebar />

      <main className="pt-14 pb-20 lg:pb-6 lg:pl-[280px]">
        {/* Cover Photo */}
        <div className="h-48 md:h-64 bg-gradient-to-r from-primary via-cse-purple to-primary relative">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20viewBox%3D%220%200%2060%2060%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cg%20fill%3D%22none%22%20fill-rule%3D%22evenodd%22%3E%3Cg%20fill%3D%22%23ffffff%22%20fill-opacity%3D%220.1%22%3E%3Cpath%20d%3D%22M36%2034v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6%2034v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6%204V0H4v4H0v2h4v4h2V6h4V4H6z%22%2F%3E%3C%2Fg%3E%3C%2Fg%3E%3C%2Fsvg%3E')] opacity-50" />
          <button className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 bg-card/20 backdrop-blur-sm rounded-lg text-primary-foreground hover:bg-card/30 transition-colors duration-200">
            <Camera className="w-4 h-4" />
            <span className="text-sm font-medium hidden sm:inline">Edit Cover</span>
          </button>
        </div>

        {/* Profile Info */}
        <div className="max-w-4xl mx-auto px-4 -mt-20 relative z-10">
          <div className="bg-card rounded-xl shadow-card p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar */}
              <div className="relative -mt-20 md:-mt-16">
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="w-32 h-32 rounded-full bg-secondary border-4 border-card shadow-lg"
                />
                <button className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-secondary hover:bg-muted flex items-center justify-center transition-colors duration-200">
                  <Camera className="w-4 h-4 text-foreground" />
                </button>
              </div>

              {/* Info */}
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
                  <div>
                    <h1 className="text-2xl font-bold text-foreground">{currentUser.name}</h1>
                    <p className="text-muted-foreground">@{currentUser.studentId.toLowerCase()}</p>
                  </div>
                  <button className="flex items-center justify-center gap-2 px-4 py-2 bg-secondary hover:bg-muted rounded-lg font-medium text-foreground transition-colors duration-200">
                    <Edit3 className="w-4 h-4" />
                    Edit Profile
                  </button>
                </div>

                <p className="text-foreground mb-4">
                  CSE Student passionate about web development and AI. Always learning, always growing! 🚀
                </p>

                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <GraduationCap className="w-4 h-4" />
                    <span>{currentUser.studentId}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    <span>atikuzzaman@gmail.com</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Batch {currentUser.batch}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    <span>Dhaka, Bangladesh</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <LinkIcon className="w-4 h-4" />
                    <a href="#" className="text-primary hover:underline">github.com/atik</a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-card rounded-xl shadow-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">24</p>
              <p className="text-sm text-muted-foreground">Posts</p>
            </div>
            <div className="bg-card rounded-xl shadow-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">156</p>
              <p className="text-sm text-muted-foreground">Friends</p>
            </div>
            <div className="bg-card rounded-xl shadow-card p-4 text-center">
              <p className="text-2xl font-bold text-foreground">4</p>
              <p className="text-sm text-muted-foreground">Communities</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-card rounded-xl shadow-card overflow-hidden">
            <div className="flex border-b border-border">
              <button className="flex-1 px-4 py-3 text-sm font-medium text-primary border-b-2 border-primary">
                Posts
              </button>
              <button className="flex-1 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
                About
              </button>
              <button className="flex-1 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
                Friends
              </button>
              <button className="flex-1 px-4 py-3 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
                Photos
              </button>
            </div>

            <div className="p-8 text-center">
              <p className="text-muted-foreground">Your posts will appear here</p>
            </div>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
};

export default Profile;
