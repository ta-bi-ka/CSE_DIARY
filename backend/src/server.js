const http = require('http');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const app = require('./app');
const { initializeSocketHandlers } = require('./socket/socketHandler');
const { initializeIO } = require('./utils/notifications');
const { MongoMemoryServer } = require('mongodb-memory-server');

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cse_diary';
const USE_IN_MEMORY_DB = String(process.env.USE_IN_MEMORY_DB || '').toLowerCase() === 'true';

async function connectDB() {
  try {
    if (USE_IN_MEMORY_DB) {
      const mem = await MongoMemoryServer.create();
      const uri = mem.getUri();
      await mongoose.connect(uri, { autoIndex: true });
      console.log('MongoDB (memory) connected:', uri);
    } else {
      await mongoose.connect(MONGODB_URI, { autoIndex: true });
      console.log('MongoDB connected:', MONGODB_URI);
    }
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
}

async function startServer() {
  await connectDB();
  
  const server = http.createServer(app);
  
  // Initialize Socket.IO with CORS
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });
  
  // Initialize socket event handlers
  initializeSocketHandlers(io);
  
  // Initialize IO for notification utils
  initializeIO(io);
  
  // Make io accessible to routes via app.locals
  app.locals.io = io;
  
  server.listen(PORT, () => {
    console.log(`CSE Diary backend listening on port ${PORT}`);
    console.log('Socket.IO server initialized');
  });
}

startServer();
