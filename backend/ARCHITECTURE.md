# CSE Diary - System Architecture

## Overview
CSE Diary is a full-stack social networking platform for BUET CSE students and alumni, with role-based access and admin approval workflows.

## Tech Stack

### Backend
- **Node.js + Express**: REST API
- **MongoDB + Mongoose**: NoSQL database with rich schemas
- **JWT**: Access + refresh tokens for stateless auth
- **Multer**: File uploads (ID cards, profile pictures, post images)
- **bcryptjs**: Password hashing
- **Middleware**: Auth guards (admin/alumni/approved), error handling

### Frontend
- **React 18 + Vite**: Modern SPA with fast dev/build
- **Material-UI (MUI)**: Enterprise UI components, theming
- **React Query**: Server state management, caching
- **Axios**: HTTP client with refresh token interceptor
- **React Router**: Client-side routing with protected routes

## Architecture Diagram

```
┌───────────────────────────────────────────────────────────────────┐
│                          Client Layer                              │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  React SPA (Vite + MUI + React Router + React Query)        │ │
│  │  - Register/Login (JWT tokens in localStorage)              │ │
│  │  - Feed (posts, likes, comments)                            │ │
│  │  - Friends (search, requests, connections)                  │ │
│  │  - Chat (one-to-one messaging)                              │ │
│  │  - Sessions (browse, register, host)                        │ │
│  │  - Notifications (real-time counts, mark read)              │ │
│  │  - Profile (view/edit)                                      │ │
│  │  - Admin (approvals, user management)                       │ │
│  └───────────────────┬──────────────────────────────────────────┘ │
│                      │ Axios (Authorization: Bearer <token>)      │
└──────────────────────┼────────────────────────────────────────────┘
                       │
                       ▼ HTTP/JSON
┌───────────────────────────────────────────────────────────────────┐
│                        API Layer (Express)                         │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Middleware Pipeline                                         │ │
│  │  - CORS, Body Parser, Morgan (logging)                      │ │
│  │  - Auth Middleware: protect, requireApproved, requireAdmin  │ │
│  │  - Multer (file uploads: ID cards, profile pics, images)    │ │
│  │  - Error Handler (global exception handling)                │ │
│  └───────────────────┬──────────────────────────────────────────┘ │
│                      │                                             │
│  ┌──────────────────┴──────────────────────────────────────────┐ │
│  │  Route Handlers (Controllers)                               │ │
│  │  - /api/auth      → Register, Login, Refresh, Logout, Me    │ │
│  │  - /api/users     → Profile, Search, Batch                  │ │
│  │  - /api/posts     → Feed, Create, Like, Comment             │ │
│  │  - /api/friends   → Request, Accept, Reject, List, Unfriend │ │
│  │  - /api/chat      → Chats, Messages, Send, Mark Read        │ │
│  │  - /api/sessions  → Upcoming, Register, Host, Cancel        │ │
│  │  - /api/notifications → List, Unread, Mark Read             │ │
│  │  - /api/admin     → Pending, Approve, Reject, Block         │ │
│  └───────────────────┬──────────────────────────────────────────┘ │
└──────────────────────┼────────────────────────────────────────────┘
                       │
                       ▼ Mongoose ODM
┌───────────────────────────────────────────────────────────────────┐
│                    Database Layer (MongoDB)                        │
│  ┌──────────────────────────────────────────────────────────────┐ │
│  │  Collections (Schemas)                                       │ │
│  │  - users          → Roles, status, batch, interests         │ │
│  │  - posts          → Content, visibility, likes, comments     │ │
│  │  - comments       → Post comments, soft delete               │ │
│  │  - reactions      → Likes per post                           │ │
│  │  - friendrequests → Sent, received, pending                  │ │
│  │  - friendships    → Established connections                  │ │
│  │  - chats          → One-to-one conversations                 │ │
│  │  - messages       → Chat messages, read status               │ │
│  │  - alumnisessions → Weekend events, registration             │ │
│  │  - sessionregistrations → User session sign-ups             │ │
│  │  - notifications  → Typed notifications, read markers        │ │
│  └──────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Registration & Approval Flow
1. User submits register form (name, email, password, studentId, BUET ID image)
2. Backend creates `User` with `status: pending`
3. Admin logs in, views pending users
4. Admin approves → `status: approved` → user can access platform
5. Admin rejects → `status: rejected` → user cannot log in

### Authentication Flow
1. User logs in with email/password
2. Backend returns `{ accessToken, refreshToken }` pair
3. Frontend stores tokens in `localStorage`
4. Every request attaches `Authorization: Bearer <accessToken>`
5. On 401, frontend calls `/auth/refresh` with `refreshToken`
6. Backend issues new token pair, frontend retries request

### Feed & Post Flow
1. User creates post with visibility (public/batch/friends)
2. Backend auto-extracts batch from `studentId` if visibility=batch
3. `POST.getFeedForUser()` queries posts matching user's batch + friends
4. User likes post → increment `likesCount`, create `Reaction` doc
5. User comments → create `Comment` doc, increment `commentsCount`

### Friend Request Flow
1. User A sends friend request to User B → create `FriendRequest`
2. User B accepts → create `Friendship` doc, increment `friendsCount` for both
3. User B rejects → update `FriendRequest.status = rejected`
4. Unfriend → soft-delete `Friendship`, decrement counts

### Chat Flow
1. User opens chat with friend → `Chat.findOrCreate(user1, user2)`
2. User sends message → create `Message` doc, update `Chat.lastMessage`
3. Messages queried with pagination, sorted by `createdAt`
4. Mark read → update `Message.isRead`, `readAt`

### Session Flow
1. Alumni creates session → validate weekend, auto-set `status: upcoming`
2. Student registers → `SessionRegistration.registerUser()`, increment `registeredCount`
3. Student cancels → decrement `registeredCount`, notify host
4. Alumni cancels session → notify all registered users

### Notification Flow
1. Event triggers notification creation (friend request, like, comment, session registration)
2. Notification doc stored with `type`, `sender`, `recipient`, `relatedModel`, `relatedId`
3. Frontend queries `/notifications`, displays badge with unread count
4. User marks read → update `isRead`, `readAt`

## Security

### Authentication
- Passwords hashed with bcryptjs (salt rounds: 10)
- JWT access tokens expire in 7d (configurable)
- Refresh tokens expire in 30d
- Tokens signed with `JWT_SECRET` and `JWT_REFRESH_SECRET`

### Authorization
- `protect` middleware: verifies access token, attaches `req.userId`
- `requireApproved`: blocks pending/rejected users
- `requireAdmin`: restricts admin routes to `role=admin`
- `requireAlumni`: restricts session hosting to `role=alumni`

### File Uploads
- Multer validates file types (images only for ID cards, profile pics)
- Max file size: 5MB (configurable via `MAX_FILE_SIZE`)
- Files stored in `/uploads` with structured directories
- Paths stored in DB, served via static middleware

## Deployment

### Backend
1. Set environment variables:
   - `MONGODB_URI`: MongoDB connection string
   - `JWT_SECRET`, `JWT_REFRESH_SECRET`: Strong secrets
   - `CLIENT_URL`: Frontend origin for CORS
2. Run `npm install`
3. Start MongoDB
4. Run `node scripts/seed.js` (optional dummy data)
5. Run `npm start` or `npm run dev`
6. Deploy to Heroku/Railway/DigitalOcean

### Frontend
1. Set `VITE_API_URL` to backend URL
2. Run `npm install`
3. Run `npm run build`
4. Deploy `dist/` to Vercel/Netlify/S3+CloudFront

### Database
- Use MongoDB Atlas for cloud-hosted DB
- Enable authentication and IP whitelisting
- Create indexes for performance (auto-created by Mongoose)

---

**Next Steps**: Add WebSocket support for real-time chat/notifications, implement image compression, add rate limiting, integrate Cloudinary for file storage.