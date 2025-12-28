# CSE Diary Backend - Setup & Run Guide

## ✅ Status: Ready to Run

All dependencies have been installed and bugs have been fixed. The backend is ready for development and testing.

---

## 📋 Prerequisites

- **Node.js**: v14+ (LTS recommended)
- **npm**: v6+
- **MongoDB**: Either local instance or use in-memory database (recommended for development)

---

## 🚀 Quick Start

### 1. **Install Dependencies** (Already Done)
```bash
npm install
```
This installs all required packages:
- Express.js - Web framework
- Mongoose - MongoDB ODM
- Socket.IO - Real-time communication
- JWT - Authentication
- Multer - File uploads
- bcryptjs - Password hashing
- CORS - Cross-origin support

### 2. **Environment Setup**

Create a `.env` file in the root directory (template available in `.env.example`):

```bash
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
# Option 1: Use local MongoDB instance
MONGODB_URI=mongodb://127.0.0.1:27017/cse_diary

# Option 2: Use in-memory database (RECOMMENDED for development)
USE_IN_MEMORY_DB=true

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key
JWT_REFRESH_SECRET=your_super_secret_refresh_key
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# File Upload Configuration
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Frontend URL
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

---

## 🎯 Running the Backend

### **Option 1: Using In-Memory Database** (Recommended for Development)

```bash
set USE_IN_MEMORY_DB=true
npm run dev
```

**Advantages:**
- No MongoDB installation required
- Fast startup
- Fresh database each run
- Perfect for testing and development

### **Option 2: Using Local MongoDB**

First, ensure MongoDB is running locally:
```bash
mongod
```

Then start the server:
```bash
npm start
```

Or with auto-reload (development):
```bash
npm run dev
```

### **Option 3: Using Custom Script**

```bash
npm run start:check
```

This script starts the server and verifies it's responding on the health endpoint.

---

## 🔍 Verify Server is Running

Once started, you should see:
```
MongoDB (memory) connected: mongodb://127.0.0.1:xxxxx/
CSE Diary backend listening on port 5000
Socket.IO server initialized
```

Test the health endpoint:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "CSE Diary API is running",
  "timestamp": "2025-12-27T06:02:06.243Z"
}
```

---

## 📚 API Endpoints

### Authentication Routes (`/api/auth`)
- `POST /register` - User registration
- `POST /login` - User login
- `POST /refresh` - Refresh token
- `GET /me` - Get current user (requires auth)
- `POST /logout` - User logout

### User Routes (`/api/users`)
- `GET /profile/:userId` - Get user profile
- `PUT /profile` - Update own profile
- `GET /search` - Search users
- `GET /batch/:batch` - Get users by batch

### Post Routes (`/api/posts`)
- `POST /` - Create post
- `GET /feed` - Get user's feed
- `GET /:postId` - Get single post
- `POST /:postId/like` - Toggle like
- `POST /:postId/comment` - Add comment

### Friend Routes (`/api/friends`)
- `POST /request/:userId` - Send friend request
- `POST /accept/:requestId` - Accept request
- `GET /friends` - Get friends list

### Chat Routes (`/api/chat`)
- `GET /` - Get all chats
- `POST /create` - Create/get chat
- `GET /:chatId/messages` - Get messages

### Session Routes (`/api/sessions`)
- `POST /` - Create alumni session
- `GET /upcoming` - Get upcoming sessions
- `POST /register/:sessionId` - Register for session

### Admin Routes (`/api/admin`)
- `GET /pending-users` - Get pending registrations
- `PUT /approve-user/:userId` - Approve user
- `PUT /reject-user/:userId` - Reject user

### Notification Routes (`/api/notifications`)
- `GET /` - Get notifications
- `PUT /:notificationId/read` - Mark as read
- `PUT /read-all` - Mark all as read

---

## 🐛 Fixed Issues

### 1. **Socket.IO JWT Verification Bug** ✅
**Issue**: socketHandler.js was using `decoded.id` instead of `decoded.userId`
**Fix**: Updated to use correct JWT payload field (`decoded.userId`)
**File**: `src/socket/socketHandler.js` (line 19)

### 2. **Dependencies Installation** ✅
All npm packages installed successfully including:
- mongodb-memory-server (for in-memory DB support)

### 3. **Database Connection** ✅
- Supports both local MongoDB and in-memory database
- In-memory database auto-initializes when `USE_IN_MEMORY_DB=true`

---

## 🔧 Development Tips

### Auto-reload on file changes:
```bash
npm run dev
```

### View logs in development:
The server uses Morgan middleware for HTTP request logging when `NODE_ENV=development`

### Reset database:
Simply restart the server when using in-memory database (data is not persisted)

---

## 📦 Project Structure

```
src/
├── app.js                 # Express app configuration
├── server.js              # Server entry point
├── controllers/           # Route handlers
├── models/                # Mongoose schemas
├── routes/                # API route definitions
├── middlewares/           # Express middlewares
├── socket/                # Socket.IO handlers
├── utils/                 # Helper functions
└── config/                # Configuration files
```

---

## 🚨 Common Issues & Solutions

### Port 5000 already in use
```bash
# Change port in .env
PORT=5001
```

### MongoDB connection error
```bash
# Use in-memory database instead
USE_IN_MEMORY_DB=true
```

### CORS errors
- Make sure `FRONTEND_URL` is set correctly in `.env`
- Default is `http://localhost:3000`

### JWT token errors
- Ensure `JWT_SECRET` is set in `.env`
- Default dev value is: `dev_secret_change_me`

---

## 📖 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [Mongoose Documentation](https://mongoosejs.com/)
- [Socket.IO Documentation](https://socket.io/)
- [JWT Documentation](https://jwt.io/)

---

## ✨ Status

✅ All dependencies installed
✅ All critical bugs fixed
✅ Database configuration ready
✅ Socket.IO setup verified
✅ API routes initialized
✅ Authentication system ready

**The backend is ready to run!**
