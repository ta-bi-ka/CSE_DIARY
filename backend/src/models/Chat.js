const mongoose = require('mongoose');

/**
 * Chat Model
 * Represents one-to-one chat conversations between friends
 */
const chatSchema = new mongoose.Schema({
  // ==================== PARTICIPANTS ====================
  participants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }],
  
  // ==================== LAST MESSAGE INFO ====================
  lastMessage: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Message'
  },
  
  lastMessageAt: {
    type: Date,
    default: Date.now
  },
  
  // ==================== STATUS ====================
  isActive: {
    type: Boolean,
    default: true
  }
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
chatSchema.index({ participants: 1 });
chatSchema.index({ lastMessageAt: -1 });

// ==================== VALIDATION ====================

/**
 * Ensure exactly 2 participants (one-to-one chat only)
 */
chatSchema.pre('save', function(next) {
  if (this.participants.length !== 2) {
    return next(new Error('Chat must have exactly 2 participants'));
  }
  
  // Ensure participants are unique
  const [p1, p2] = this.participants;
  if (p1.toString() === p2.toString()) {
    return next(new Error('Cannot create chat with yourself'));
  }
  
  next();
});

// ==================== INSTANCE METHODS ====================

/**
 * Get the other participant in the chat
 * @param {ObjectId} userId - Current user's ID
 * @returns {ObjectId}
 */
chatSchema.methods.getOtherParticipant = function(userId) {
  return this.participants.find(
    participantId => participantId.toString() !== userId.toString()
  );
};

/**
 * Update last message info
 * @param {ObjectId} messageId
 */
chatSchema.methods.updateLastMessage = async function(messageId) {
  this.lastMessage = messageId;
  this.lastMessageAt = new Date();
  return await this.save();
};

// ==================== STATIC METHODS ====================

/**
 * Find or create a chat between two users
 * @param {ObjectId} user1Id
 * @param {ObjectId} user2Id
 * @returns {Chat}
 */
chatSchema.statics.findOrCreate = async function(user1Id, user2Id) {
  // Check if chat already exists
  let chat = await this.findOne({
    participants: { $all: [user1Id, user2Id] }
  })
    .populate('participants', 'name profilePicture studentId batch role')
    .populate('lastMessage');
  
  if (!chat) {
    // Create new chat
    chat = await this.create({
      participants: [user1Id, user2Id]
    });
    
    chat = await this.findById(chat._id)
      .populate('participants', 'name profilePicture studentId batch role');
  }
  
  return chat;
};

/**
 * Get all chats for a user (sorted by last message)
 * @param {ObjectId} userId
 * @returns {Query}
 */
chatSchema.statics.getChatsForUser = function(userId) {
  return this.find({
    participants: userId,
    isActive: true
  })
    .populate('participants', 'name profilePicture studentId batch role')
    .populate('lastMessage')
    .sort({ lastMessageAt: -1 });
};

/**
 * Check if chat exists between two users
 * @param {ObjectId} user1Id
 * @param {ObjectId} user2Id
 * @returns {Boolean}
 */
chatSchema.statics.chatExists = async function(user1Id, user2Id) {
  const chat = await this.findOne({
    participants: { $all: [user1Id, user2Id] }
  });
  
  return !!chat;
};

const Chat = mongoose.model('Chat', chatSchema);

module.exports = Chat;
