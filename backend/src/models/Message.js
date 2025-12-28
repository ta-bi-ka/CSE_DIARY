const mongoose = require('mongoose');

/**
 * Message Model
 * Represents messages in chat conversations
 */
const messageSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  chat: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat',
    required: [true, 'Chat reference is required']
  },
  
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true,
    maxlength: [5000, 'Message cannot exceed 5000 characters']
  },
  
  // ==================== MESSAGE TYPE ====================
  messageType: {
    type: String,
    enum: {
      values: ['text', 'image', 'file'],
      message: 'Message type must be text, image, or file'
    },
    default: 'text'
  },
  
  attachments: [{
    type: String // File paths for images or files
  }],
  
  // ==================== STATUS ====================
  isRead: {
    type: Boolean,
    default: false
  },
  
  readAt: {
    type: Date
  },
  
  isDeleted: {
    type: Boolean,
    default: false
  },
  
  deletedAt: {
    type: Date
  }
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
messageSchema.index({ chat: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });
messageSchema.index({ isRead: 1 });

// ==================== INSTANCE METHODS ====================

/**
 * Mark message as read
 */
messageSchema.methods.markAsRead = async function() {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    await this.save();
  }
  return this;
};

/**
 * Soft delete message
 */
messageSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return await this.save();
};

// ==================== STATIC METHODS ====================

/**
 * Get messages for a chat (with pagination)
 * @param {ObjectId} chatId
 * @param {Number} page
 * @param {Number} limit
 * @returns {Query}
 */
messageSchema.statics.getMessagesForChat = function(chatId, page = 1, limit = 50) {
  const skip = (page - 1) * limit;
  
  return this.find({ 
    chat: chatId, 
    isDeleted: false 
  })
    .sort({ createdAt: -1 }) // Latest first
    .skip(skip)
    .limit(limit)
    .populate('sender', 'name profilePicture studentId batch role');
};

/**
 * Mark all messages in chat as read for a user
 * @param {ObjectId} chatId
 * @param {ObjectId} userId
 */
messageSchema.statics.markChatAsRead = async function(chatId, userId) {
  await this.updateMany(
    {
      chat: chatId,
      sender: { $ne: userId }, // Messages not sent by current user
      isRead: false
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );
};

/**
 * Get unread message count for a user across all chats
 * @param {ObjectId} userId
 * @returns {Number}
 */
messageSchema.statics.getUnreadCount = async function(userId) {
  const Chat = mongoose.model('Chat');
  const userChats = await Chat.find({ 
    participants: userId 
  }).select('_id');
  
  const chatIds = userChats.map(chat => chat._id);
  
  const count = await this.countDocuments({
    chat: { $in: chatIds },
    sender: { $ne: userId },
    isRead: false,
    isDeleted: false
  });
  
  return count;
};

/**
 * Get unread count per chat for a user
 * @param {ObjectId} userId
 * @returns {Array} Array of { chatId, count }
 */
messageSchema.statics.getUnreadCountPerChat = async function(userId) {
  const Chat = mongoose.model('Chat');
  const userChats = await Chat.find({ 
    participants: userId 
  }).select('_id');
  
  const chatIds = userChats.map(chat => chat._id);
  
  const unreadCounts = await this.aggregate([
    {
      $match: {
        chat: { $in: chatIds },
        sender: { $ne: userId },
        isRead: false,
        isDeleted: false
      }
    },
    {
      $group: {
        _id: '$chat',
        count: { $sum: 1 }
      }
    }
  ]);
  
  return unreadCounts.map(item => ({
    chatId: item._id,
    count: item.count
  }));
};

const Message = mongoose.model('Message', messageSchema);

module.exports = Message;
