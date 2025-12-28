import { useState } from 'react';
import { Search, Send, Phone, Video, Info, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import MobileNav from '@/components/MobileNav';
import { users, chatMessages, currentUser, type Message } from '@/data/dummyData';
import { Link } from 'react-router-dom';

const CSEChat = () => {
  const friends = users.filter(u => u.id !== currentUser.id);
  const [selectedFriend, setSelectedFriend] = useState(friends[0]);
  const [messages, setMessages] = useState<Record<string, Message[]>>(chatMessages);
  const [newMessage, setNewMessage] = useState('');
  const [showChatList, setShowChatList] = useState(true);

  const currentMessages = messages[selectedFriend.id] || [];

  const handleSend = () => {
    if (!newMessage.trim()) return;

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      content: newMessage,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => ({
      ...prev,
      [selectedFriend.id]: [...(prev[selectedFriend.id] || []), newMsg],
    }));
    setNewMessage('');
  };

  const handleSelectFriend = (friend: typeof friends[0]) => {
    setSelectedFriend(friend);
    setShowChatList(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="pt-14 pb-16 lg:pb-0 h-screen">
        <div className="h-full flex">
          {/* Chat List - Left Panel */}
          <div className={`${showChatList ? 'flex' : 'hidden'} lg:flex flex-col w-full lg:w-80 bg-card border-r border-border`}>
            {/* Header */}
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-xl font-bold text-foreground">CSEChat</h1>
                <Link to="/home" className="lg:hidden p-2 rounded-lg hover:bg-secondary">
                  <ArrowLeft className="w-5 h-5" />
                </Link>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Search conversations..."
                  className="w-full h-10 pl-10 pr-4 bg-secondary rounded-lg text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            {/* Conversations List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
              {friends.map((friend) => {
                const lastMessage = messages[friend.id]?.[messages[friend.id].length - 1];
                return (
                  <button
                    key={friend.id}
                    onClick={() => handleSelectFriend(friend)}
                    className={`w-full flex items-center gap-3 p-4 hover:bg-secondary/50 transition-colors duration-200 ${
                      selectedFriend.id === friend.id ? 'bg-secondary' : ''
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      <img
                        src={friend.avatar}
                        alt={friend.name}
                        className="w-12 h-12 rounded-full bg-secondary"
                      />
                      {friend.isOnline && (
                        <span className="absolute bottom-0 right-0 online-indicator" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-foreground truncate">{friend.name}</h3>
                        {lastMessage && (
                          <span className="text-xs text-muted-foreground">{lastMessage.timestamp}</span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground truncate">
                        {lastMessage?.content || 'Start a conversation'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Chat Window - Right Panel */}
          <div className={`${!showChatList ? 'flex' : 'hidden'} lg:flex flex-col flex-1 bg-background`}>
            {/* Chat Header */}
            <div className="flex items-center justify-between p-4 bg-card border-b border-border">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setShowChatList(true)}
                  className="lg:hidden p-2 rounded-lg hover:bg-secondary"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="relative">
                  <img
                    src={selectedFriend.avatar}
                    alt={selectedFriend.name}
                    className="w-10 h-10 rounded-full bg-secondary"
                  />
                  {selectedFriend.isOnline && (
                    <span className="absolute bottom-0 right-0 online-indicator" />
                  )}
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">{selectedFriend.name}</h2>
                  <p className="text-xs text-muted-foreground">
                    {selectedFriend.isOnline ? 'Active now' : 'Offline'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="w-9 h-9 rounded-full hover:bg-secondary flex items-center justify-center transition-colors duration-200">
                  <Phone className="w-5 h-5 text-primary" />
                </button>
                <button className="w-9 h-9 rounded-full hover:bg-secondary flex items-center justify-center transition-colors duration-200">
                  <Video className="w-5 h-5 text-primary" />
                </button>
                <button className="w-9 h-9 rounded-full hover:bg-secondary flex items-center justify-center transition-colors duration-200">
                  <Info className="w-5 h-5 text-primary" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
              {currentMessages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <img
                    src={selectedFriend.avatar}
                    alt={selectedFriend.name}
                    className="w-20 h-20 rounded-full bg-secondary mb-4"
                  />
                  <h3 className="font-semibold text-foreground mb-1">{selectedFriend.name}</h3>
                  <p className="text-sm text-muted-foreground">Start a conversation!</p>
                </div>
              ) : (
                currentMessages.map((message) => {
                  const isSent = message.senderId === currentUser.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className="flex items-end gap-2 max-w-[70%]">
                        {!isSent && (
                          <img
                            src={selectedFriend.avatar}
                            alt={selectedFriend.name}
                            className="w-7 h-7 rounded-full bg-secondary flex-shrink-0"
                          />
                        )}
                        <div>
                          <div className={`chat-bubble ${isSent ? 'chat-bubble-sent' : 'chat-bubble-received'}`}>
                            <p className="text-sm">{message.content}</p>
                          </div>
                          <p className={`text-xs text-muted-foreground mt-1 ${isSent ? 'text-right' : 'text-left'}`}>
                            {message.timestamp}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 bg-card border-t border-border">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 h-11 px-4 bg-secondary rounded-full text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20"
                />
                <button
                  onClick={handleSend}
                  disabled={!newMessage.trim()}
                  className="w-11 h-11 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MobileNav />
    </div>
  );
};

export default CSEChat;
