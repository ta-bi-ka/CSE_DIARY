# Deployment Guide - CSE Diary

## Prerequisites
- Node.js 18+ installed
- MongoDB 5+ (local or Atlas)
- Git for version control
- npm or yarn package manager

---

## Local Development Setup

### 1. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# MONGODB_URI=mongodb://127.0.0.1:27017/cse_diary
# JWT_SECRET=your_super_secret_jwt_key
# JWT_REFRESH_SECRET=your_super_secret_refresh_key
# CLIENT_URL=http://localhost:3000

# Start MongoDB (if running locally)
# Windows: mongod --dbpath C:\data\db
# Linux/Mac: mongod --dbpath /data/db

# Seed database (optional)
node scripts/seed.js

# Start development server
npm run dev
```

Backend runs at http://localhost:5000

### 2. Frontend Setup
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_URL=http://localhost:5000/api" > .env.local

# Start development server
npm run dev
```

Frontend runs at http://localhost:3000

---

## Production Deployment

### Backend Deployment (Railway/Heroku/DigitalOcean)

#### Option A: Railway
1. Create account at [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Add environment variables:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/cse_diary
   JWT_SECRET=production_secret_min_32_chars
   JWT_REFRESH_SECRET=production_refresh_secret_min_32_chars
   JWT_EXPIRE=7d
   JWT_REFRESH_EXPIRE=30d
   CLIENT_URL=https://your-frontend-domain.vercel.app
   FRONTEND_URL=https://your-frontend-domain.vercel.app
   PORT=5000
   NODE_ENV=production
   ```
5. Railway auto-detects Node.js and deploys
6. Get your backend URL: `https://your-app.railway.app`

**Note**: Railway supports WebSocket connections out-of-the-box. No additional configuration needed for Socket.IO.

#### Option B: Heroku
```bash
# Install Heroku CLI
# Login to Heroku
heroku login

# Create app
heroku create your-app-name

# Add MongoDB addon (optional)
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set MONGODB_URI=your_mongodb_connection_string
heroku config:set JWT_SECRET=your_secret
heroku config:set JWT_REFRESH_SECRET=your_refresh_secret
heroku config:set CLIENT_URL=https://your-frontend.vercel.app

# Deploy
git push heroku main

# Open app
heroku open
```

#### Option C: DigitalOcean App Platform
1. Create DigitalOcean account
2. Go to "Apps" → "Create App"
3. Connect GitHub repository
4. Choose backend directory as source
5. Set environment variables (same as above)
6. Deploy and get URL

### Frontend Deployment (Vercel/Netlify)

#### Option A: Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to frontend folder
cd frontend

# Deploy
vercel

# Follow prompts:
# - Project name: cse-diary-frontend
# - Framework: Vite
# - Build command: npm run build
# - Output directory: dist

# Set environment variable in Vercel dashboard
# VITE_API_URL=https://your-backend.railway.app/api

# Production deployment
vercel --prod
```

#### Option B: Netlify
1. Create account at [netlify.com](https://netlify.com)
2. Click "Add new site" → "Import from Git"
3. Connect GitHub repository
4. Configure build settings:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `frontend/dist`
5. Add environment variable:
   - Key: `VITE_API_URL`
   - Value: `https://your-backend.railway.app/api`
6. Deploy site

---

## Database Setup

### MongoDB Atlas (Cloud)
1. Create account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
2. Create free cluster (M0)
3. Create database user with password
4. Whitelist IP addresses (0.0.0.0/0 for all, or specific IPs)
5. Get connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/cse_diary?retryWrites=true&w=majority
   ```
6. Use this as `MONGODB_URI` in backend environment

### Local MongoDB
```bash
# Install MongoDB Community Edition
# Windows: Download from mongodb.com/try/download/community
# Linux: sudo apt-get install mongodb
# Mac: brew install mongodb-community

# Start MongoDB
# Windows: mongod --dbpath C:\data\db
# Linux/Mac: sudo systemctl start mongod

# Create database
mongosh
use cse_diary
```

---

## CORS Configuration

Update backend `.env` with frontend URL:
```env
CLIENT_URL=https://your-frontend.vercel.app
```

Backend automatically configures CORS to allow this origin.

---

## File Storage (Production)

### Option A: Keep Local Storage
- Backend serves files from `/uploads` via static middleware
- Works for small-scale deployments
- Ensure `UPLOAD_PATH=./uploads` in `.env`

### Option B: Cloudinary (Recommended for Production)
1. Create account at [cloudinary.com](https://cloudinary.com)
2. Get API credentials
3. Install Cloudinary SDK:
   ```bash
   npm install cloudinary multer-storage-cloudinary
   ```
4. Update `src/middlewares/upload.js`:
   ```javascript
   const cloudinary = require('cloudinary').v2;
   const { CloudinaryStorage } = require('multer-storage-cloudinary');

   cloudinary.config({
     cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
     api_key: process.env.CLOUDINARY_API_KEY,
     api_secret: process.env.CLOUDINARY_API_SECRET
   });

   const storage = new CloudinaryStorage({
     cloudinary: cloudinary,
     params: { folder: 'cse-diary', allowed_formats: ['jpg', 'png', 'gif'] }
   });
   ```
5. Add environment variables:
   ```env
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

---

## SSL/HTTPS

### Backend
- Railway/Heroku provide automatic HTTPS
- For custom domains, add SSL certificate via platform dashboard

### Frontend
- Vercel/Netlify provide automatic HTTPS
- Custom domains get free Let's Encrypt SSL

---

## Performance Optimization

### Backend
```javascript
// Add compression middleware
npm install compression
const compression = require('compression');
app.use(compression());

// Add rate limiting
npm install express-rate-limit
const rateLimit = require('express-rate-limit');
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Add helmet for security headers
npm install helmet
const helmet = require('helmet');
app.use(helmet());
```

### Frontend
```bash
# Build with optimizations
npm run build

# Analyze bundle size
npm install -D rollup-plugin-visualizer
# Add to vite.config.js:
import { visualizer } from 'rollup-plugin-visualizer';
export default defineConfig({
  plugins: [react(), visualizer()]
});
```

### Database
- Create indexes (auto-created by Mongoose schemas)
- Use MongoDB Atlas auto-scaling for production
- Enable connection pooling (Mongoose default)

---

## Monitoring & Logging

### Backend Monitoring
1. **Sentry** for error tracking:
   ```bash
   npm install @sentry/node
   ```
2. **Morgan** for access logs (already included)
3. **Winston** for structured logging:
   ```bash
   npm install winston
   ```

### Frontend Monitoring
1. **Sentry** for error tracking:
   ```bash
   npm install @sentry/react
   ```
2. **Google Analytics** for user tracking
3. **LogRocket** for session replay

---

## Environment Variables Checklist

### Backend (.env)
- [ ] `MONGODB_URI` - MongoDB connection string
- [ ] `JWT_SECRET` - Strong secret (min 32 chars)
- [ ] `JWT_REFRESH_SECRET` - Different strong secret
- [ ] `CLIENT_URL` - Frontend URL for CORS
- [ ] `PORT` - Server port (default 5000)
- [ ] `NODE_ENV` - Set to `production`
- [ ] `MAX_FILE_SIZE` - File upload limit
- [ ] `UPLOAD_PATH` - Upload directory path

### Frontend (.env.local or Vercel)
- [ ] `VITE_API_URL` - Backend API base URL

---

## Post-Deployment Tasks

### 1. Create First Admin
```javascript
// Option A: Run seed script (creates admin@cse.com)
node scripts/seed.js

// Option B: Manually in MongoDB
db.users.updateOne(
  { email: "your-email@example.com" },
  { $set: { role: "admin", status: "approved" } }
)
```

### 2. Test Core Features
- [ ] Register new user
- [ ] Admin approval flow
- [ ] Login and token refresh
- [ ] Create post with image
- [ ] Send friend request
- [ ] Chat message
- [ ] Create alumni session
- [ ] Notifications

### 3. Configure Email (Optional)
For email notifications, integrate Nodemailer:
```bash
npm install nodemailer
```

---

## Troubleshooting

### Backend won't start
- Check MongoDB connection string
- Verify all required env variables are set
- Check logs for error messages
- Ensure port is not already in use

### CORS errors
- Verify `CLIENT_URL` matches frontend origin exactly
- Check frontend is using correct `VITE_API_URL`
- Ensure no trailing slashes in URLs

### File upload fails
- Check `MAX_FILE_SIZE` setting
- Verify `uploads/` directory exists and is writable
- Test with smaller file sizes first

### Token refresh issues
- Check JWT secrets are set correctly
- Verify refresh token endpoint is accessible
- Clear localStorage and re-login

---

## Backup & Recovery

### Database Backup
```bash
# Backup MongoDB
mongodump --uri="mongodb+srv://user:pass@cluster.mongodb.net/cse_diary" --out=./backup

# Restore MongoDB
mongorestore --uri="mongodb+srv://user:pass@cluster.mongodb.net/cse_diary" ./backup/cse_diary
```

### File Backup
- Upload `/uploads` directory to S3 or similar
- Schedule daily backups via cron job

---

## Security Checklist

- [ ] Use strong JWT secrets (min 32 random characters)
- [ ] Enable HTTPS for all production environments
- [ ] Set `NODE_ENV=production` in backend
- [ ] Restrict MongoDB access to specific IPs
- [ ] Enable rate limiting on API endpoints
- [ ] Validate and sanitize all user inputs
- [ ] Keep dependencies updated (`npm audit fix`)
- [ ] Use environment variables for all secrets
- [ ] Enable helmet middleware for security headers
- [ ] Implement CSRF protection for sensitive operations

---

## WebSocket Configuration

### Real-time Features
The application uses Socket.IO for real-time chat and notifications. The WebSocket server is initialized automatically with the Express server.

#### Backend Configuration
Socket.IO is configured in `server.js`:
```javascript
const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true
  }
});
```

**Environment Variables Required:**
- `FRONTEND_URL`: Your frontend URL for CORS (e.g., `https://yourapp.vercel.app`)

#### Frontend Configuration
Socket connection is managed via SocketContext in `frontend/src/context/SocketContext.jsx`

**Environment Variables Required:**
- `VITE_API_URL`: Backend URL (e.g., `https://your-backend.railway.app`)

#### Real-time Features Implemented:
1. **Chat Messages**: New messages appear instantly without page refresh
2. **Typing Indicators**: See when other users are typing in chat
3. **Notifications**: Instant notifications for likes, comments, friend requests, sessions
4. **Connection Status**: Visual indicators showing online/offline status

#### WebSocket Events:
- `new-message`: Emitted when a new chat message is sent
- `user-typing`: Emitted when a user is typing in a chat
- `new-notification`: Emitted when a new notification is created
- `notification-count`: Emitted when notification count changes

#### Production Deployment Notes:
- **Railway**: WebSocket support is built-in, no extra config needed
- **Heroku**: Requires sticky sessions for WebSocket connections
  ```bash
  heroku features:enable http-session-affinity
  ```
- **Nginx Reverse Proxy**: Add WebSocket upgrade headers:
  ```nginx
  location / {
    proxy_pass http://backend:5000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_set_header Host $host;
  }
  ```

#### Testing WebSocket Connection:
```bash
# Backend logs should show:
Socket.IO server initialized
User connected: <userId> (<userName>)

# Frontend console should show:
Socket connected
Connected to real-time server: Connected to real-time server
```

#### Troubleshooting WebSocket Issues:
1. **Connection fails**: Check CORS configuration in server.js
2. **Disconnects frequently**: Verify firewall/proxy allows WebSocket connections
3. **Events not received**: Check authentication token is valid
4. **Typing lag**: Ensure debounce timeout is set (default 2 seconds)

---

---

**Production-Ready Deployment Complete** ✅