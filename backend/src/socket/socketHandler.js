const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Chat = require('../models/Chat');

// Store active user socket connections
const userSockets = new Map(); // userId -> socketId

/**
 * Socket.IO authentication middleware
 */
const socketAuthMiddleware = async (socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication token required'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return next(new Error('User not found'));
    }

    if (user.status !== 'approved') {
      return next(new Error('Account not approved'));
    }

    socket.userId = user._id.toString();
    socket.user = user;
    next();
  } catch (error) {
    next(new Error('Invalid authentication token'));
  }
};

/**
 * Initialize Socket.IO event handlers
 */
const initializeSocketHandlers = (io) => {
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    const userId = socket.userId;
    console.log(`User connected: ${userId} (${socket.user.name})`);
    
    // Store socket connection
    userSockets.set(userId, socket.id);

    // Join user's personal room for notifications
    socket.join(`user:${userId}`);

    // Notify user of successful connection
    socket.emit('connected', { userId, message: 'Connected to real-time server' });

    /**
     * Join a chat room
     */
    socket.on('join-chat', async (chatId) => {
      try {
        // Verify user is participant in this chat
        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit('error', { message: 'Chat not found' });
          return;
        }

        const isParticipant = chat.participants.some(
          p => p.toString() === userId
        );

        if (!isParticipant) {
          socket.emit('error', { message: 'Not authorized for this chat' });
          return;
        }

        socket.join(`chat:${chatId}`);
        console.log(`User ${userId} joined chat ${chatId}`);
      } catch (error) {
        console.error('Error joining chat:', error);
        socket.emit('error', { message: 'Failed to join chat' });
      }
    });

    /**
     * Leave a chat room
     */
    socket.on('leave-chat', (chatId) => {
      socket.leave(`chat:${chatId}`);
      console.log(`User ${userId} left chat ${chatId}`);
    });

    /**
     * Typing indicator
     */
    socket.on('typing', ({ chatId, isTyping }) => {
      socket.to(`chat:${chatId}`).emit('user-typing', {
        userId,
        userName: socket.user.name,
        isTyping
      });
    });

    /**
     * Handle disconnection
     */
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${userId}`);
      userSockets.delete(userId);
    });
  });

  return io;
};

/**
 * Emit a new message to chat participants
 */
const emitNewMessage = (io, chatId, message) => {
  io.to(`chat:${chatId}`).emit('new-message', message);
};

/**
 * Emit a notification to a specific user
 */
const emitNotification = (io, userId, notification) => {
  io.to(`user:${userId}`).emit('new-notification', notification);
};

/**
 * Emit notification count update to a user
 */
const emitNotificationCount = (io, userId, count) => {
  io.to(`user:${userId}`).emit('notification-count', { count });
};

/**
 * Get online status of a user
 */
const isUserOnline = (userId) => {
  return userSockets.has(userId);
};

/**
 * Get all online users
 */
const getOnlineUsers = () => {
  return Array.from(userSockets.keys());
};

module.exports = {
  initializeSocketHandlers,
  emitNewMessage,
  emitNotification,
  emitNotificationCount,
  isUserOnline,
  getOnlineUsers
};
