# CSE Diary - Complete Feature List

## Authentication & Authorization

### User Registration
- **Multipart form** with name, email, password, studentId, phone, BUET ID card image
- **Auto-batch extraction** from studentId format (XX05XXX → batch 20XX)
- **Pending approval flow**: New accounts start with `status: pending`
- **Role selection**: student/alumni (admin assigned manually)
- **Validation**: studentId format, email uniqueness, password strength

### Login & Session Management
- **JWT access + refresh tokens**: Access token (7d), refresh token (30d)
- **Auto-refresh on 401**: Frontend transparently renews expired tokens
- **Logout**: Clears refresh token from DB and client storage
- **Me endpoint**: Fetches current user profile with full details

### Authorization Guards
- **protect**: Verifies JWT token, attaches `userId` to request
- **requireApproved**: Blocks pending/rejected users from platform
- **requireAdmin**: Restricts admin routes to `role=admin`
- **requireAlumni**: Restricts session hosting to `role=alumni`
- **requireMember**: Ensures approved status for core features

---

## User Profile & Discovery

### Profile Management
- **View profile**: Name, email, studentId, batch, bio, interests, stats
- **Edit profile**: Bio, profile picture, contact info (LinkedIn, GitHub, phone)
- **Alumni fields**: Current company, job title, graduation year, location
- **Interests**: Checkboxes for CP, Web, AI, ML, App Dev, Game Dev
- **Statistics**: Friends count, posts count

### User Search & Discovery
- **Search by name**: Text search across approved users
- **Filter by batch**: Browse users by graduation year
- **Batch posts**: View all public/batch-visible posts for specific batch
- **User posts**: View all posts by specific user (respecting visibility)

---

## Social Networking

### Friend Management
- **Send friend request**: One-way request with pending status
- **Accept/Reject requests**: Receiver controls acceptance
- **View requests**: Separate lists for received vs sent requests
- **Friends list**: All established friendships
- **Unfriend**: Soft-delete friendship, decrement counts
- **Mutual friends**: Query shared connections between users

### Posts & Feed
- **Create post**: Text content (5000 char max), optional images (multiple)
- **Visibility modes**:
  - **Public**: Visible to all approved users
  - **Batch**: Visible only to same batch (auto-targeted)
  - **Friends**: Visible only to friends and author
- **Feed algorithm**: Personalized feed based on visibility, batch, friendships
- **Like posts**: Toggle like, increment/decrement count
- **Unlike**: Remove reaction, update count
- **Soft delete**: Posts can be deleted by author or admin

### Comments & Reactions
- **Add comment**: Text comments on posts
- **View comments**: Paginated list per post
- **Delete comment**: Author or admin can delete
- **Soft delete**: Comments marked as deleted, not removed
- **Like count**: Aggregate reactions per post
- **Reactions list**: View all users who liked a post

---

## Messaging & Chat

### One-to-One Chat
- **Chat creation**: Auto-create chat between two friends
- **Message types**: Text, image, file attachments
- **Send message**: Real-time message creation with Socket.IO emission
- **View messages**: Paginated message history (50 per page)
- **Last message**: Track most recent message per chat
- **Mark as read**: Update read status and timestamp
- **Unread count**: Total unread messages across all chats
- **Unread per chat**: Count unread messages in each conversation
- **Soft delete**: Messages can be deleted by sender
- **Real-time updates**: New messages appear instantly via WebSocket
- **Typing indicators**: See when other user is typing (with 2s debounce)
- **Connection status**: Visual indicator showing online/offline status

### Chat Features
- **Friend validation**: Chat only available between friends
- **Participants**: Exactly 2 users per chat
- **Sorting**: Chats sorted by last message timestamp
- **Chat list**: View all active conversations
- **Chat rooms**: Socket.IO rooms for isolated chat communication
- **Join/Leave rooms**: Auto-join on chat open, leave on chat close
- **Auto-scroll**: Messages scroll to bottom on new message

---

## Alumni Weekend Sessions

### Session Management (Alumni)
- **Host session**: Alumni can create weekend events
- **Weekend validation**: Sessions must be Saturday or Sunday
- **Session details**: Title, description, topic, date, time, duration
- **Mode**: Online, offline, or hybrid with venue/meeting link
- **Capacity**: Max participants, registration count
- **Target audience**: All users, students only, or specific batch
- **Status**: Upcoming, ongoing, completed, cancelled
- **Update session**: Modify details before session starts
- **Cancel session**: Notify all registered users
- **View registrations**: See all attendees and their status

### Session Participation (Students/Alumni)
- **Browse sessions**: View all upcoming sessions
- **Session details**: Full info including host, date, location
- **Register**: Sign up for open sessions
- **Cancel registration**: Withdraw before session
- **Registration validation**: Check capacity, timing, prerequisites
- **My registered sessions**: View all signed-up events
- **Attendance tracking**: Host marks attendance post-session
- **Session resources**: Access shared materials and links

---

## Notifications

### Notification Types
- **Friend requests**: New friend request received
- **Friend accepted**: Request was accepted
- **Post like**: Someone liked your post
- **Post comment**: Someone commented on your post
- **Session registration**: User registered for your session
- **Session cancellation**: Host cancelled session you registered for
- **Session reminder**: Upcoming session reminder
- **Account status**: Approval/rejection notification
- **System messages**: Platform-wide announcements

### Notification Features
- **Real-time counts**: Unread notification badge with live updates
- **Mark as read**: Individual notification marking
- **Mark all read**: Bulk update all notifications
- **Pagination**: Efficient loading of notification history
- **Auto-cleanup**: Old notifications can be pruned
- **Related links**: Deep links to post/session/user
- **Real-time delivery**: Instant notifications via Socket.IO
- **Toast notifications**: Browser toast on new notification
- **Unread highlighting**: Visual distinction for unread notifications
- **Live badge**: Connection status indicator
- **Socket events**: Real-time notification and count updates

---

## Admin Panel

### User Management
- **Pending approvals**: View all pending user registrations
- **Approve user**: Set status to approved, grant platform access
- **Reject user**: Set status to rejected, provide reason
- **Block/Unblock user**: Toggle user access (soft ban)
- **View all users**: Filterable list of all registered users
- **Search users**: Find users by name, email, studentId
- **User details**: View full profile including ID card image

### Content Moderation
- **Delete post**: Admin can remove inappropriate posts
- **View reported content**: (Future: user-reported posts)
- **Audit logs**: (Future: track admin actions)

---

## File Uploads & Media

### Supported Uploads
- **ID card images**: Required during registration (JPEG, PNG, GIF)
- **Profile pictures**: Update avatar (JPEG, PNG, GIF)
- **Post images**: Multiple images per post (JPEG, PNG, GIF)
- **Chat attachments**: Send files in messages

### Upload Configuration
- **Max file size**: 5MB per file (configurable)
- **File validation**: Image type checking via Multer
- **Storage**: Local filesystem with structured directories
- **Paths**: `/uploads/idcards/`, `/uploads/profiles/`, `/uploads/posts/`
- **Serving**: Static middleware exposes `/uploads` endpoint
- **Deletion helpers**: Clean up files when records deleted

---

## Data Integrity & Validation

### Input Validation
- **Student ID format**: XX05XXX pattern (e.g., 2205001)
- **Email format**: Standard RFC validation
- **Password strength**: Minimum 6 characters (configurable)
- **Phone numbers**: Bangladesh format validation
- **URLs**: LinkedIn, GitHub link validation
- **Weekend dates**: Sessions must be Sat/Sun
- **Batch extraction**: Auto-parse batch from studentId

### Database Constraints
- **Unique emails**: No duplicate email registrations
- **Unique studentIDs**: One account per student ID
- **Unique friendships**: Bidirectional uniqueness enforced
- **One registration per session**: User can't register twice
- **Chat participants**: Exactly 2 users, no self-chat

### Business Logic
- **Approved status required**: Most routes block pending users
- **Friend-only chat**: Chat requires established friendship
- **Alumni-only hosting**: Only alumni can create sessions
- **Weekend enforcement**: Sessions validated against calendar
- **Capacity limits**: Session registration respects max participants

---

## Performance & Optimization

### Database Indexes
- **User**: email, studentId, batch, role+status, name (text)
- **Post**: author+createdAt, targetBatch+createdAt, isDeleted+createdAt, content (text)
- **Friendship**: user1+user2 (unique), user1+isActive, user2+isActive
- **Chat**: participants, lastMessageAt
- **Message**: chat+createdAt, sender+createdAt, isRead
- **AlumniSession**: host+sessionDate, sessionDate+status, topic+title (text)
- **Notification**: recipient+isRead+createdAt

### Pagination
- **Feed**: 10 posts per page (configurable)
- **Comments**: 20 per page
- **Messages**: 50 per page
- **Sessions**: 10 per page
- **Notifications**: 20 per page
- **User search**: Configurable limits

### Caching (Frontend)
- **React Query**: Automatic caching for feed, friends, sessions
- **Stale-while-revalidate**: Background refetching
- **Optimistic updates**: Instant UI feedback, background sync

---

## Security Features

### Password Security
- **Hashing**: bcryptjs with 10 salt rounds
- **No plaintext**: Passwords never stored or logged in plain
- **Field exclusion**: Password excluded from queries by default

### Token Security
- **Access token**: Short-lived (7d), stateless verification
- **Refresh token**: Long-lived (30d), stored in DB
- **Token rotation**: New refresh token issued on refresh
- **Logout invalidation**: Refresh token cleared from DB

### File Security
- **Type validation**: Only images accepted for visual uploads
- **Size limits**: Prevent DoS via large file uploads
- **Path sanitization**: Prevent directory traversal

### API Security
- **CORS**: Configurable `CLIENT_URL` whitelist
- **Helmet**: (Recommended addition) Security headers
- **Rate limiting**: (Recommended addition) Prevent abuse
- **Input sanitization**: Trim and validate all inputs

---

## Frontend UI/UX Features

### Design System
- **Material-UI (MUI)**: Professional component library
- **Custom theme**: Primary/secondary colors, border radius, typography
- **Responsive**: Mobile-first grid layout, stacks, breakpoints
- **Dark mode ready**: Theme configured for mode switching

### Navigation
- **App bar**: Sticky header with menu icon
- **Drawer menu**: Collapsible side nav with icons
- **Breadcrumbs**: (Optional addition) Page hierarchy
- **Protected routes**: Auto-redirect to login if unauthenticated

### Interactions
- **Toast notifications**: Success/error feedback via Notistack
- **Loading states**: Skeleton screens, spinners
- **Empty states**: Helpful messages when no data
- **Dialogs**: Comment sections, confirmations
- **Form validation**: Real-time error messages

### Accessibility
- **Semantic HTML**: Proper heading hierarchy
- **ARIA labels**: Screen reader support
- **Keyboard navigation**: Tab order, focus indicators
- **Color contrast**: WCAG AA compliance

---

## API Endpoints Summary

### Auth
- `POST /api/auth/register` - Register new user (pending)
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Logout and clear refresh token
- `GET /api/auth/me` - Get current user profile

### Users
- `GET /api/users/profile/:userId` - Get user profile
- `PUT /api/users/profile` - Update own profile
- `GET /api/users/search` - Search users by name
- `GET /api/users/batch/:batch` - Get users by batch
- `GET /api/users/:userId/posts` - Get user's posts

### Posts
- `POST /api/posts` - Create new post
- `GET /api/posts/feed` - Get personalized feed
- `GET /api/posts/batch/:batch` - Get batch posts
- `GET /api/posts/:postId` - Get single post
- `PUT /api/posts/:postId` - Update post
- `DELETE /api/posts/:postId` - Delete post
- `POST /api/posts/:postId/like` - Toggle like
- `GET /api/posts/:postId/likes` - Get post likes
- `POST /api/posts/:postId/comments` - Add comment
- `GET /api/posts/:postId/comments` - Get comments
- `DELETE /api/posts/:postId/comments/:commentId` - Delete comment

### Friends
- `POST /api/friends/request/:receiverId` - Send friend request
- `PUT /api/friends/accept/:requestId` - Accept request
- `PUT /api/friends/reject/:requestId` - Reject request
- `GET /api/friends/requests/received` - Get received requests
- `GET /api/friends/requests/sent` - Get sent requests
- `GET /api/friends` - Get friends list
- `DELETE /api/friends/:friendId` - Unfriend

### Chat
- `GET /api/chat` - Get all chats
- `POST /api/chat/:userId` - Create or get chat
- `GET /api/chat/unread-count` - Get total unread count
- `GET /api/chat/:chatId/messages` - Get messages
- `POST /api/chat/:chatId/messages` - Send message
- `PUT /api/chat/messages/:messageId/read` - Mark message read

### Sessions
- `GET /api/sessions` - Get upcoming sessions
- `GET /api/sessions/my/registered` - Get my registrations
- `GET /api/sessions/:sessionId` - Get session details
- `POST /api/sessions/:sessionId/register` - Register for session
- `DELETE /api/sessions/:sessionId/register` - Cancel registration
- `POST /api/sessions` - Host new session (alumni only)
- `GET /api/sessions/my/hosted` - Get my hosted sessions (alumni only)
- `PUT /api/sessions/:sessionId` - Update session (alumni only)
- `DELETE /api/sessions/:sessionId` - Cancel session (alumni only)
- `GET /api/sessions/:sessionId/registrations` - Get registrations (alumni only)

### Notifications
- `GET /api/notifications` - Get all notifications
- `GET /api/notifications/unread` - Get unread notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PUT /api/notifications/:notificationId/read` - Mark as read
- `PUT /api/notifications/mark-all-read` - Mark all as read

### Admin
- `GET /api/admin/pending-users` - Get pending approvals
- `PUT /api/admin/approve-user/:userId` - Approve user
- `PUT /api/admin/reject-user/:userId` - Reject user
- `PUT /api/admin/block-user/:userId` - Toggle block user
- `GET /api/admin/users` - Get all users (filterable)
- `DELETE /api/admin/delete-post/:postId` - Delete post

---

## Environment Configuration

### Backend (.env)
```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/cse_diary
JWT_SECRET=dev_secret_change_me
JWT_REFRESH_SECRET=dev_refresh_secret_change_me
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

**Note**: `FRONTEND_URL` is required for Socket.IO CORS configuration.

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:5000/api
```

**Note**: Ensure `VITE_API_URL` points to your backend API for both HTTP and WebSocket connections.

---

## Testing & Seed Data

### Seed Script
- **Location**: `scripts/seed.js`
- **Clears all data** and populates:
  - 1 admin user (2005001)
  - 1 alumni (2105002) with company info
  - 3 students (2205003, 2205004, 2205005 - one pending)
  - Friendships between approved students
  - 3 sample posts (public, batch, friends)
  - Reactions on posts
  - Chat conversation with messages
  - Alumni session (next Saturday)
  - Session registrations

### Default Credentials (After Seed)
- **Admin**: `admin@cse.com` / `Admin@123`
- **Alumni**: `ashiq.alumni@cse.com` / `Alumni@123`
- **Student**: `shifa.student@cse.com` / `Student@123`
- **Student 2**: `rafi.student@cse.com` / `Student@123`

---

## Future Enhancements

### Real-Time Features ✅ **IMPLEMENTED**
- ✅ WebSocket integration for live chat (Socket.IO)
- ✅ Real-time notification push
- ✅ Typing indicators in chat
- ✅ Online/offline connection status

### Advanced Search
- Elasticsearch for full-text search
- Filter by interests, batch, role
- Fuzzy matching for names

### Content Features
- Video uploads and playback
- Post bookmarks/saves
- Share posts to external platforms
- Polls and surveys

### Community Features
- Group chats (multi-user)
- Events and RSVPs
- Job board for alumni
- Mentorship matching

### Performance
- Redis caching layer
- CDN for static assets
- Image compression (Sharp)
- Database read replicas

### Security
- Two-factor authentication
- Email verification
- Rate limiting (express-rate-limit)
- CAPTCHA for registration
- Audit logs for admin actions

---

**Complete Full-Stack Solution Ready for Production Deployment** 🚀