const mongoose = require('mongoose');

/**
 * Reaction Model
 * Represents likes/reactions on posts
 * One user can only like a post once
 */
const reactionSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: [true, 'Post reference is required']
  },
  
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User reference is required']
  },
  
  reactionType: {
    type: String,
    enum: {
      values: ['like', 'love', 'celebrate', 'support'],
      message: 'Reaction type must be like, love, celebrate, or support'
    },
    default: 'like'
  }
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
// Compound index: One user can only have one reaction per post
reactionSchema.index({ post: 1, user: 1 }, { unique: true });
reactionSchema.index({ post: 1, createdAt: -1 });
reactionSchema.index({ user: 1, createdAt: -1 });

// ==================== STATIC METHODS ====================

/**
 * Toggle reaction: add if doesn't exist, remove if exists
 * @param {ObjectId} postId
 * @param {ObjectId} userId
 * @param {String} reactionType
 * @returns {Object} { action: 'added' | 'removed', reaction }
 */
reactionSchema.statics.toggleReaction = async function(postId, userId, reactionType = 'like') {
  try {
    // Check if reaction already exists
    const existingReaction = await this.findOne({ post: postId, user: userId });
    
    if (existingReaction) {
      // Remove reaction
      await this.deleteOne({ _id: existingReaction._id });
      
      // Decrement post likes count
      const Post = mongoose.model('Post');
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: -1 } });
      
      return { action: 'removed', reaction: existingReaction };
    } else {
      // Add new reaction
      const newReaction = await this.create({
        post: postId,
        user: userId,
        reactionType
      });
      
      // Increment post likes count
      const Post = mongoose.model('Post');
      await Post.findByIdAndUpdate(postId, { $inc: { likesCount: 1 } });
      
      return { action: 'added', reaction: newReaction };
    }
  } catch (error) {
    throw new Error(`Failed to toggle reaction: ${error.message}`);
  }
};

/**
 * Get reactions for a post
 * @param {ObjectId} postId
 * @returns {Query}
 */
reactionSchema.statics.getPostReactions = function(postId) {
  return this.find({ post: postId })
    .populate('user', 'name profilePicture studentId batch role')
    .sort({ createdAt: -1 });
};

/**
 * Check if user has reacted to a post
 * @param {ObjectId} postId
 * @param {ObjectId} userId
 * @returns {Boolean}
 */
reactionSchema.statics.hasUserReacted = async function(postId, userId) {
  const reaction = await this.findOne({ post: postId, user: userId });
  return !!reaction;
};

const Reaction = mongoose.model('Reaction', reactionSchema);

module.exports = Reaction;
