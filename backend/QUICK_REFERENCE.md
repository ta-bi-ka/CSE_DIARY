# Quick Reference - Backend Commands

## 🚀 Start Server

```bash
# Development with auto-reload (recommended)
npm run dev

# Production
npm start

# With health check verification
npm run start:check
```

## 🔧 Common Tasks

```bash
# Install dependencies
npm install

# Run tests (if configured)
npm test

# View package info
npm list

# Update dependencies
npm update
```

## 📍 Important Files

| File | Purpose |
|------|---------|
| `.env` | Environment variables (PORT, JWT secrets, DB URI) |
| `src/server.js` | Main server entry point |
| `src/app.js` | Express app configuration |
| `package.json` | Dependencies and scripts |
| `SETUP_GUIDE.md` | Detailed setup instructions |
| `INSTALLATION_REPORT.md` | Installation summary and bugs fixed |

## 🌐 API Base URL

```
http://localhost:5000/api
```

## 📊 Main API Routes

| Route | Purpose |
|-------|---------|
| `/auth` | Authentication (login, register, refresh token) |
| `/users` | User profiles and search |
| `/posts` | Create/view posts, like, comment |
| `/friends` | Friend requests and connections |
| `/chat` | Messages and conversations |
| `/sessions` | Alumni sessions and registration |
| `/notifications` | User notifications |
| `/admin` | Admin operations (approve users, etc) |

## 🔐 Authentication

All protected endpoints require:

```
Authorization: Bearer <ACCESS_TOKEN>
```

Get token from `/api/auth/login` response.

## 🗄️ Database Options

### Option 1: In-Memory (Development - RECOMMENDED)
```bash
# Set in .env or command line
USE_IN_MEMORY_DB=true
npm run dev
```

### Option 2: Local MongoDB
```bash
# Start MongoDB
mongod

# Set in .env
MONGODB_URI=mongodb://127.0.0.1:27017/cse_diary
npm run dev
```

## 🆘 Troubleshooting

| Problem | Solution |
|---------|----------|
| Port 5000 in use | Change PORT in .env |
| MongoDB connection error | Set USE_IN_MEMORY_DB=true |
| CORS errors | Check FRONTEND_URL in .env |
| JWT errors | Verify JWT_SECRET in .env |
| Module not found | Run `npm install` |

## 📝 Environment Variables

```bash
# Server
PORT=5000
NODE_ENV=development

# Authentication
JWT_SECRET=dev_secret_change_me
JWT_REFRESH_SECRET=dev_refresh_secret_change_me
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d

# Database
USE_IN_MEMORY_DB=true
MONGODB_URI=mongodb://127.0.0.1:27017/cse_diary

# Upload
MAX_FILE_SIZE=5242880
UPLOAD_PATH=./uploads

# Frontend
CLIENT_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000
```

## ✅ Verification

Check server is running:
```bash
curl http://localhost:5000/api/health
```

Expected response:
```json
{
  "success": true,
  "message": "CSE Diary API is running",
  "timestamp": "2025-12-27T..."
}
```

## 📦 Key Dependencies

- **express**: Web framework
- **mongoose**: MongoDB database
- **socket.io**: Real-time communication
- **jsonwebtoken**: Authentication
- **bcryptjs**: Password encryption
- **multer**: File uploads
- **cors**: Cross-origin requests
- **morgan**: HTTP logging

## 🎯 Development Workflow

1. Make changes to code
2. Server auto-reloads (with `npm run dev`)
3. Check terminal for errors
4. Test endpoints with API client (Postman, Thunder, etc)
5. Check logs for debugging

## 🔍 Server Logs

The server logs:
- HTTP requests (when NODE_ENV=development)
- Database connections
- Socket.IO connections
- Errors and validation issues

## ⚡ Performance Tips

- Use in-memory database for development
- Enable compression in production
- Use connection pooling
- Cache frequently accessed data
- Monitor response times

## 📌 Status Check

```bash
# See running Node processes
Get-Process node

# Kill server gracefully
Ctrl + C

# Kill specific process
Stop-Process -Id <PID>
```

---

**Last Updated:** December 27, 2025
