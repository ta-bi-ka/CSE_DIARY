import { users } from '@/data/dummyData';
import { Link } from 'react-router-dom';

const RightSidebar = () => {
  const friends = users.slice(1); // Exclude current user

  return (
    <aside className="fixed right-0 top-14 w-[280px] h-[calc(100vh-56px)] bg-card border-l border-border p-4 overflow-y-auto scrollbar-thin hidden xl:block">
      {/* Contacts Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground">Friends</h3>
        <span className="text-xs text-muted-foreground">{friends.filter(f => f.isOnline).length} online</span>
      </div>

      {/* Friends List */}
      <div className="space-y-1">
        {friends.map((friend) => (
          <Link
            key={friend.id}
            to="/chat"
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors duration-200 group"
          >
            <div className="relative">
              <img
                src={friend.avatar}
                alt={friend.name}
                className="w-9 h-9 rounded-full bg-secondary"
              />
              {friend.isOnline && (
                <span className="absolute bottom-0 right-0 online-indicator" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors duration-200">
                {friend.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {friend.isOnline ? 'Active now' : 'Offline'}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-border" />

      {/* Batch Communities Quick Access */}
      <div className="mb-4">
        <h3 className="font-semibold text-foreground mb-3">Communities</h3>
        <div className="space-y-2">
          {['2024', '2023', '2022', '2021'].map((batch) => (
            <Link
              key={batch}
              to={`/communities/cse${batch}`}
              className="flex items-center gap-3 p-2 rounded-lg hover:bg-secondary transition-colors duration-200"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-bold text-primary">{batch.slice(2)}</span>
              </div>
              <span className="text-sm text-foreground">CSE {batch}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Sponsored / Announcements */}
      <div className="p-4 bg-secondary/50 rounded-xl">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">Announcement</p>
        <p className="text-sm text-foreground">
          📢 Mid-term exam schedule released. Check the notice board!
        </p>
      </div>
    </aside>
  );
};

export default RightSidebar;
