import { Home, MessageCircle, Users, User, LogOut, BookOpen, Code } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { currentUser } from '@/data/dummyData';

const LeftSidebar = () => {
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Home', path: '/home' },
    { icon: MessageCircle, label: 'CSEChat', path: '/chat' },
    { icon: Users, label: 'Communities', path: '/communities' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="fixed left-0 top-14 w-[280px] h-[calc(100vh-56px)] bg-card border-r border-border p-4 overflow-y-auto scrollbar-thin hidden lg:block">
      {/* User Profile Card */}
      <div className="mb-6 p-4 bg-secondary/50 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={currentUser.avatar}
              alt={currentUser.name}
              className="w-12 h-12 rounded-full bg-secondary"
            />
            <span className="absolute bottom-0 right-0 online-indicator" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground truncate">{currentUser.name}</h3>
            <p className="text-sm text-muted-foreground">{currentUser.studentId}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`nav-link ${isActive(item.path) ? 'nav-link-active' : ''}`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Divider */}
      <div className="my-4 border-t border-border" />

      {/* Quick Links */}
      <div className="space-y-1">
        <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Quick Links
        </p>
        <a href="#" className="nav-link">
          <BookOpen className="w-5 h-5" />
          <span>Resources</span>
        </a>
        <a href="#" className="nav-link">
          <Code className="w-5 h-5" />
          <span>Code Playground</span>
        </a>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-border" />

      {/* Logout */}
      <Link to="/" className="nav-link text-cse-red hover:bg-cse-red/10">
        <LogOut className="w-5 h-5" />
        <span>Logout</span>
      </Link>

      {/* Footer */}
      <div className="mt-6 px-3">
        <p className="text-xs text-muted-foreground">
          CSE Diary © 2024
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          Built for CSE Students
        </p>
      </div>
    </aside>
  );
};

export default LeftSidebar;
