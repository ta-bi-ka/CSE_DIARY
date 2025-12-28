const mongoose = require('mongoose');

/**
 * Friendship Model
 * Represents established friendships (after request is accepted)
 */
const friendshipSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User1 is required']
  },
  
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User2 is required']
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  unfriendedAt: {
    type: Date
  },
  
  unfriendedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
// Ensure friendship uniqueness (bidirectional)
friendshipSchema.index({ user1: 1, user2: 1 }, { unique: true });
friendshipSchema.index({ user1: 1, isActive: 1 });
friendshipSchema.index({ user2: 1, isActive: 1 });

// ==================== MIDDLEWARE ====================

/**
 * Pre-save: Ensure user1 < user2 for consistent ordering
 */
friendshipSchema.pre('save', function(next) {
  if (this.isNew) {
    // Always store smaller ID as user1 to prevent duplicates
    if (this.user1.toString() > this.user2.toString()) {
      [this.user1, this.user2] = [this.user2, this.user1];
    }
  }
  next();
});

// ==================== INSTANCE METHODS ====================

/**
 * Unfriend: Soft delete the friendship
 * @param {ObjectId} userId - User who initiated unfriend
 */
friendshipSchema.methods.unfriend = async function(userId) {
  this.isActive = false;
  this.unfriendedAt = new Date();
  this.unfriendedBy = userId;
  await this.save();
  
  // Decrement friend counts
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(this.user1, { $inc: { friendsCount: -1 } });
  await User.findByIdAndUpdate(this.user2, { $inc: { friendsCount: -1 } });
  
  return this;
};

// ==================== STATIC METHODS ====================

/**
 * Get all friends for a user
 * @param {ObjectId} userId
 * @returns {Query}
 */
friendshipSchema.statics.getFriendsForUser = async function(userId) {
  const friendships = await this.find({
    $or: [
      { user1: userId, isActive: true },
      { user2: userId, isActive: true }
    ]
  })
    .populate('user1', 'name profilePicture studentId batch role')
    .populate('user2', 'name profilePicture studentId batch role');
  
  // Extract the friend (not the querying user)
  const friends = friendships.map(friendship => {
    const friend = friendship.user1._id.toString() === userId.toString() 
      ? friendship.user2 
      : friendship.user1;
    return friend;
  });
  
  return friends;
};

/**
 * Get friend IDs for a user (for queries)
 * @param {ObjectId} userId
 * @returns {Array} Array of friend ObjectIds
 */
friendshipSchema.statics.getFriendIds = async function(userId) {
  const friendships = await this.find({
    $or: [
      { user1: userId, isActive: true },
      { user2: userId, isActive: true }
    ]
  }).select('user1 user2');
  
  const friendIds = friendships.map(friendship => {
    return friendship.user1.toString() === userId.toString() 
      ? friendship.user2 
      : friendship.user1;
  });
  
  return friendIds;
};

/**
 * Check if two users are friends
 * @param {ObjectId} userId1
 * @param {ObjectId} userId2
 * @returns {Boolean}
 */
friendshipSchema.statics.areFriends = async function(userId1, userId2) {
  const [smallerId, largerId] = [userId1, userId2].sort();
  
  const friendship = await this.findOne({
    user1: smallerId,
    user2: largerId,
    isActive: true
  });
  
  return !!friendship;
};

/**
 * Get mutual friends between two users
 * @param {ObjectId} userId1
 * @param {ObjectId} userId2
 * @returns {Array}
 */
friendshipSchema.statics.getMutualFriends = async function(userId1, userId2) {
  const friends1 = await this.getFriendIds(userId1);
  const friends2 = await this.getFriendIds(userId2);
  
  // Find intersection
  const mutualIds = friends1.filter(id => 
    friends2.some(id2 => id.toString() === id2.toString())
  );
  
  // Get user details
  const User = mongoose.model('User');
  const mutualFriends = await User.find({ 
    _id: { $in: mutualIds } 
  }).select('name profilePicture studentId batch role');
  
  return mutualFriends;
};

const Friendship = mongoose.model('Friendship', friendshipSchema);

module.exports = Friendship;
