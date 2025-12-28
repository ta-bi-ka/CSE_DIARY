import { Search, Bell, MessageCircle, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import { currentUser } from '@/data/dummyData';

const Navbar = () => {
  return (
    <nav className="fixed top-0 left-0 right-0 h-14 bg-card border-b border-border z-50 px-4">
      <div className="h-full max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/home" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-glow transition-transform duration-200 group-hover:scale-105">
            <span className="text-primary-foreground font-bold text-lg">CD</span>
          </div>
          <span className="text-xl font-bold text-foreground hidden sm:block">
            CSE <span className="text-primary">Diary</span>
          </span>
        </Link>

        {/* Search Bar */}
        <div className="flex-1 max-w-md mx-4 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search CSE Diary..."
              className="w-full h-10 pl-10 pr-4 bg-secondary rounded-full text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-200"
            />
          </div>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <button className="relative w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors duration-200">
            <Bell className="w-5 h-5 text-foreground" />
            <span className="absolute top-1 right-1 w-4 h-4 bg-cse-red rounded-full text-[10px] text-primary-foreground flex items-center justify-center font-medium">
              3
            </span>
          </button>

          {/* Messages */}
          <Link 
            to="/chat" 
            className="relative w-10 h-10 rounded-full bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors duration-200"
          >
            <MessageCircle className="w-5 h-5 text-foreground" />
            <span className="absolute top-1 right-1 w-4 h-4 bg-cse-green rounded-full text-[10px] text-primary-foreground flex items-center justify-center font-medium">
              2
            </span>
          </Link>

          {/* Profile */}
          <button className="flex items-center gap-2 px-2 py-1.5 rounded-full hover:bg-secondary transition-colors duration-200">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-8 h-8 rounded-full bg-secondary"
            />
            <ChevronDown className="w-4 h-4 text-muted-foreground hidden sm:block" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
