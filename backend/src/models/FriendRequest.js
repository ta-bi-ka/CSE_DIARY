const mongoose = require('mongoose');

/**
 * FriendRequest Model
 * Represents friend/connection requests between users
 */
const friendRequestSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Sender is required']
  },
  
  receiver: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Receiver is required']
  },
  
  status: {
    type: String,
    enum: {
      values: ['pending', 'accepted', 'rejected'],
      message: 'Status must be pending, accepted, or rejected'
    },
    default: 'pending'
  },
  
  message: {
    type: String,
    trim: true,
    maxlength: [200, 'Message cannot exceed 200 characters']
  },
  
  respondedAt: {
    type: Date
  }
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
// Prevent duplicate requests between same users
friendRequestSchema.index({ sender: 1, receiver: 1 }, { unique: true });
friendRequestSchema.index({ receiver: 1, status: 1 });
friendRequestSchema.index({ sender: 1, status: 1 });

// ==================== INSTANCE METHODS ====================

/**
 * Accept friend request
 */
friendRequestSchema.methods.accept = async function() {
  this.status = 'accepted';
  this.respondedAt = new Date();
  await this.save();
  
  // Create friendship record
  const Friendship = mongoose.model('Friendship');
  await Friendship.create({
    user1: this.sender,
    user2: this.receiver
  });
  
  // Update friend counts
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(this.sender, { $inc: { friendsCount: 1 } });
  await User.findByIdAndUpdate(this.receiver, { $inc: { friendsCount: 1 } });
  
  // Create notification for sender
  const Notification = mongoose.model('Notification');
  await Notification.create({
    recipient: this.sender,
    sender: this.receiver,
    type: 'friend_request_accepted',
    message: 'accepted your friend request',
    relatedModel: 'FriendRequest',
    relatedId: this._id
  });
  
  return this;
};

/**
 * Reject friend request
 */
friendRequestSchema.methods.reject = async function() {
  this.status = 'rejected';
  this.respondedAt = new Date();
  return await this.save();
};

// ==================== STATIC METHODS ====================

/**
 * Get pending requests for a user (received)
 * @param {ObjectId} userId
 * @returns {Query}
 */
friendRequestSchema.statics.getPendingRequests = function(userId) {
  return this.find({ 
    receiver: userId, 
    status: 'pending' 
  })
    .populate('sender', 'name profilePicture studentId batch role')
    .sort({ createdAt: -1 });
};

/**
 * Get sent requests by a user
 * @param {ObjectId} userId
 * @returns {Query}
 */
friendRequestSchema.statics.getSentRequests = function(userId) {
  return this.find({ 
    sender: userId, 
    status: 'pending' 
  })
    .populate('receiver', 'name profilePicture studentId batch role')
    .sort({ createdAt: -1 });
};

/**
 * Check if request exists between two users
 * @param {ObjectId} user1Id
 * @param {ObjectId} user2Id
 * @returns {Boolean}
 */
friendRequestSchema.statics.requestExists = async function(user1Id, user2Id) {
  const request = await this.findOne({
    $or: [
      { sender: user1Id, receiver: user2Id },
      { sender: user2Id, receiver: user1Id }
    ],
    status: 'pending'
  });
  
  return !!request;
};

const FriendRequest = mongoose.model('FriendRequest', friendRequestSchema);

module.exports = FriendRequest;
