const Chat = require('../models/Chat');
const Message = require('../models/Message');
const Friendship = require('../models/Friendship');
const { asyncHandler } = require('../middlewares/errorHandler');
const { emitNewMessage } = require('../socket/socketHandler');

/**
 * CHAT CONTROLLER
 */

/**
 * @route   GET /api/chat
 * @desc    Get all chats for logged-in user
 * @access  Private
 */
exports.getChats = asyncHandler(async (req, res) => {
  const chats = await Chat.getChatsForUser(req.userId);
  
  // Get unread counts for each chat
  const unreadCounts = await Message.getUnreadCountPerChat(req.userId);
  
  // Attach unread count to each chat
  const chatsWithUnread = chats.map(chat => {
    const chatObj = chat.toObject();
    const unreadInfo = unreadCounts.find(uc => uc.chatId.toString() === chat._id.toString());
    chatObj.unreadCount = unreadInfo ? unreadInfo.count : 0;
    return chatObj;
  });
  
  res.json({
    success: true,
    message: 'Chats retrieved successfully',
    data: {
      chats: chatsWithUnread,
      count: chatsWithUnread.length
    }
  });
});

/**
 * @route   POST /api/chat/:userId
 * @desc    Create or get existing chat with a user
 * @access  Private
 */
exports.createOrGetChat = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  
  // Can't chat with yourself
  if (userId === req.userId.toString()) {
    return res.status(400).json({
      success: false,
      message: 'Cannot create chat with yourself'
    });
  }
  
  // Check if they are friends (chat only allowed between friends)
  const areFriends = await Friendship.areFriends(req.userId, userId);
  if (!areFriends) {
    return res.status(403).json({
      success: false,
      message: 'You can only chat with friends'
    });
  }
  
  const chat = await Chat.findOrCreate(req.userId, userId);
  
  res.json({
    success: true,
    message: 'Chat retrieved successfully',
    data: { chat }
  });
});

/**
 * @route   GET /api/chat/:chatId/messages
 * @desc    Get messages for a chat
 * @access  Private
 */
exports.getMessages = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { page = 1, limit = 50 } = req.query;
  
  // Verify user is part of this chat
  const chat = await Chat.findOne({
    _id: chatId,
    participants: req.userId
  });
  
  if (!chat) {
    return res.status(404).json({
      success: false,
      message: 'Chat not found or you are not a participant'
    });
  }
  
  const messages = await Message.getMessagesForChat(chatId, page, limit);
  const total = await Message.countDocuments({ chat: chatId, isDeleted: false });
  
  // Mark messages as read
  await Message.markChatAsRead(chatId, req.userId);
  
  res.json({
    success: true,
    message: 'Messages retrieved successfully',
    data: {
      messages: messages.reverse(), // Oldest first for display
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @route   POST /api/chat/:chatId/messages
 * @desc    Send message in chat
 * @access  Private
 */
exports.sendMessage = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { content } = req.body;
  
  // Verify user is part of this chat
  const chat = await Chat.findOne({
    _id: chatId,
    participants: req.userId
  });
  
  if (!chat) {
    return res.status(404).json({
      success: false,
      message: 'Chat not found or you are not a participant'
    });
  }
  
  const messageData = {
    chat: chatId,
    sender: req.userId,
    content,
    messageType: 'text'
  };
  
  // Handle file/image attachments
  if (req.files && req.files.length > 0) {
    messageData.attachments = req.files.map(file => file.path);
    messageData.messageType = 'image';
  }
  
  const message = await Message.create(messageData);
  await message.populate('sender', 'name profilePicture studentId batch role');
  
  // Update chat's last message
  await chat.updateLastMessage(message._id);
  
  // Emit real-time message to chat participants via Socket.IO
  const io = req.app.locals.io;
  if (io) {
    emitNewMessage(io, chatId, message);
  }
  
  res.status(201).json({
    success: true,
    message: 'Message sent successfully',
    data: { message }
  });
});

/**
 * @route   PUT /api/chat/messages/:messageId/read
 * @desc    Mark message as read
 * @access  Private
 */
exports.markMessageAsRead = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.messageId);
  
  if (!message) {
    return res.status(404).json({
      success: false,
      message: 'Message not found'
    });
  }
  
  // Verify user is recipient (not sender)
  const chat = await Chat.findOne({
    _id: message.chat,
    participants: req.userId
  });
  
  if (!chat) {
    return res.status(403).json({
      success: false,
      message: 'Unauthorized'
    });
  }
  
  await message.markAsRead();
  
  res.json({
    success: true,
    message: 'Message marked as read',
    data: {}
  });
});

/**
 * @route   GET /api/chat/unread-count
 * @desc    Get total unread message count
 * @access  Private
 */
exports.getUnreadCount = asyncHandler(async (req, res) => {
  const unreadCount = await Message.getUnreadCount(req.userId);
  
  res.json({
    success: true,
    message: 'Unread count retrieved successfully',
    data: { unreadCount }
  });
});
