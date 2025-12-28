# QUICK REFERENCE - Data Extraction Patterns

## 🔹 Backend Response Structure (ALWAYS)

```json
{
  "success": true | false,
  "message": "Human readable message",
  "data": {
    // ACTUAL DATA HERE
  }
}
```

## 🔹 Common Extraction Patterns

### Authentication

```typescript
// Login
const response = await authAPI.login(email, password);
const userData = response?.data?.data || response?.data;
const accessToken = userData?.accessToken;
const refreshToken = userData?.refreshToken;
const user = userData?.user;

// Get Current User
const response = await authAPI.getMe(token);
const user = response?.data?.data?.user || response?.data?.user;

// Refresh Token
const response = await authAPI.refreshToken(refreshToken);
const newAccessToken = response?.data?.data?.accessToken || response?.data?.accessToken;
```

### Posts

```typescript
// Get Feed
const response = await postsAPI.getPosts(1, 10, token);
const posts = response?.data?.data?.posts || [];
const pagination = response?.data?.data?.pagination;

// Create Post
const response = await postsAPI.createPost(content, 'public', undefined, token);
const newPost = response?.data?.data?.post;

// Like Post
const response = await postsAPI.likePost(postId, token);
const action = response?.data?.data?.action;  // 'liked' or 'unliked'
const likesCount = response?.data?.data?.likesCount;

// Get Comments
const response = await postsAPI.getPostComments(postId, 1, 20, token);
const comments = response?.data?.data?.comments || [];

// Add Comment
const response = await postsAPI.commentPost(postId, content, token);
const comment = response?.data?.data?.comment;
```

### Users

```typescript
// Get Profile
const response = await usersAPI.getProfile(userId, token);
const user = response?.data?.data?.user;
const areFriends = response?.data?.data?.areFriends;
const mutualFriendsCount = response?.data?.data?.mutualFriendsCount;

// Search Users
const response = await usersAPI.searchUsers({ q: 'john' }, 1, 20, token);
const users = response?.data?.data?.users || [];
const pagination = response?.data?.data?.pagination;

// Get Batch Users
const response = await usersAPI.getBatchUsers('2019', 1, 20, token);
const users = response?.data?.data?.users || [];
const batch = response?.data?.data?.batch;
```

### Friends

```typescript
// Get Friends List
const response = await friendsAPI.getFriends(token);
const friends = response?.data?.data?.friends || [];
const count = response?.data?.data?.count || 0;

// Send Friend Request
const response = await friendsAPI.sendRequest(receiverId, 'Hi!', token);
const friendRequest = response?.data?.data?.friendRequest;

// Get Received Requests
const response = await friendsAPI.getReceivedRequests(token);
const requests = response?.data?.data?.requests || [];

// Accept Request
const response = await friendsAPI.acceptRequest(requestId, token);
const friendRequest = response?.data?.data?.friendRequest;
```

### Chat

```typescript
// Get All Chats
const response = await chatsAPI.getChats(token);
const chats = response?.data?.data?.chats || [];
const count = response?.data?.data?.count || 0;

// Get Unread Count
const response = await chatsAPI.getUnreadCount(token);
const unreadCount = response?.data?.data?.unreadCount || 0;

// Get Messages
const response = await chatsAPI.getMessages(chatId, 1, 50, token);
const messages = response?.data?.data?.messages || [];
const pagination = response?.data?.data?.pagination;

// Send Message
const response = await chatsAPI.sendMessage(chatId, content, token);
const message = response?.data?.data?.message;
```

### Notifications

```typescript
// Get Notifications
const response = await notificationsAPI.getNotifications(1, 20, token);
const notifications = response?.data?.data?.notifications || [];
const unreadCount = response?.data?.data?.unreadCount || 0;
const pagination = response?.data?.data?.pagination;

// Get Unread Count
const response = await notificationsAPI.getUnreadCount(token);
const unreadCount = response?.data?.data?.unreadCount || 0;

// Mark as Read
const response = await notificationsAPI.markAsRead(notificationId, token);
// Returns: { success, message, data: {} }
```

### Sessions

```typescript
// Get Sessions
const response = await sessionsAPI.getSessions(1, 10, token);
const sessions = response?.data?.data?.sessions || [];
const pagination = response?.data?.data?.pagination;

// Get Session Details
const response = await sessionsAPI.getSession(sessionId, token);
const session = response?.data?.data?.session;
const isRegistered = response?.data?.data?.isRegistered;

// Register for Session
const response = await sessionsAPI.registerForSession(sessionId, token);
const registration = response?.data?.data?.registration;

// Get My Registered Sessions
const response = await sessionsAPI.getMyRegisteredSessions(token);
const registrations = response?.data?.data?.registrations || [];
const count = response?.data?.data?.count || 0;
```

### Admin

```typescript
// Get Pending Users
const response = await adminAPI.getPendingUsers(token);
const users = response?.data?.data?.users || [];
const count = response?.data?.data?.count || 0;

// Approve User
const response = await adminAPI.approveUser(userId, token);
const user = response?.data?.data?.user;

// Get All Users
const response = await adminAPI.getUsers({ status: 'approved' }, 1, 20, token);
const users = response?.data?.data?.users || [];
const pagination = response?.data?.data?.pagination;
```

## 🔹 Error Handling Pattern

```typescript
try {
  const response = await postsAPI.getPosts(1, 10, token);
  
  if (response.success) {
    // ✅ Success
    const posts = response?.data?.data?.posts || [];
    setPosts(posts);
    console.log('Success:', response.message);
  } else {
    // ❌ Backend returned error
    console.error('Error:', response.message);
    showError(response.message);
  }
} catch (error: any) {
  // ❌ Network or other error
  console.error('Failed:', error.message);
  showError('Failed to fetch posts. Please try again.');
}
```

## 🔹 React Component Pattern

```typescript
const MyComponent = () => {
  const { token } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!token) return;
      
      setLoading(true);
      setError('');
      
      try {
        const response = await postsAPI.getPosts(1, 10, token);
        
        if (response.success) {
          const postsData = response?.data?.data?.posts || [];
          setPosts(postsData);
        } else {
          setError(response.message);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch posts');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {posts.map(post => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
};
```

## 🔹 Key Rules

1. **Always use `response?.data?.data`** - Data is nested
2. **Always use optional chaining `?.`** - Prevents errors
3. **Always provide fallbacks `|| []`** - Safe defaults
4. **Check `response.success`** - Verify success
5. **Show `response.message`** - User feedback
6. **Wrap in try-catch** - Handle errors
7. **Use loading states** - Better UX
8. **Log for debugging** - Easier troubleshooting

## 🔹 Common Mistakes to Avoid

```typescript
// ❌ WRONG - Missing .data nesting
const posts = response.data.posts;

// ❌ WRONG - Missing optional chaining
const posts = response.data.data.posts;

// ❌ WRONG - No fallback value
const posts = response?.data?.data?.posts;

// ✅ CORRECT
const posts = response?.data?.data?.posts || [];
```

## 🔹 TypeScript Types

```typescript
// API Response type
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// Usage
const response: ApiResponse<{ posts: Post[]; pagination: Pagination }> = 
  await postsAPI.getPosts(1, 10, token);

const posts = response?.data?.data?.posts || [];
```
