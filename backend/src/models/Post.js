const mongoose = require('mongoose');

/**
 * Post Model
 * Represents posts created by approved users (students/alumni)
 */
const postSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  
  content: {
    type: String,
    required: [true, 'Post content is required'],
    trim: true,
    maxlength: [5000, 'Post content cannot exceed 5000 characters']
  },
  
  images: [{
    type: String // Array of image paths
  }],
  
  // ==================== TARGETING ====================
  visibility: {
    type: String,
    enum: {
      values: ['public', 'batch', 'friends'],
      message: 'Visibility must be public, batch, or friends'
    },
    default: 'public'
  },
  
  targetBatch: {
    type: String, // Only relevant if visibility is 'batch'
    trim: true
  },
  
  // ==================== ENGAGEMENT STATISTICS ====================
  likesCount: {
    type: Number,
    default: 0
  },
  
  commentsCount: {
    type: Number,
    default: 0
  },
  
  // ==================== STATUS ====================
  isDeleted: {
    type: Boolean,
    default: false
  },
  
  deletedAt: {
    type: Date
  },
  
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Can be author or admin
  }
  
}, {
  timestamps: true // createdAt and updatedAt
});

// ==================== INDEXES ====================
postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ targetBatch: 1, createdAt: -1 });
postSchema.index({ isDeleted: 1, createdAt: -1 });
postSchema.index({ content: 'text' }); // Text search

// ==================== MIDDLEWARE ====================

/**
 * Pre-save: Automatically set targetBatch from author's batch if visibility is 'batch'
 */
postSchema.pre('save', async function(next) {
  if (this.visibility === 'batch' && !this.targetBatch && this.author) {
    try {
      const User = mongoose.model('User');
      const author = await User.findById(this.author);
      if (author && author.batch) {
        this.targetBatch = author.batch;
      }
    } catch (error) {
      // Continue without setting targetBatch
    }
  }
  next();
});

// ==================== INSTANCE METHODS ====================

/**
 * Soft delete a post
 * @param {ObjectId} deletedBy - User who deleted the post
 */
postSchema.methods.softDelete = function(deletedBy) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = deletedBy;
  return this.save();
};

/**
 * Check if user can view this post
 * @param {Object} user - User object
 * @param {Array} friendIds - Array of friend IDs
 * @returns {Boolean}
 */
postSchema.methods.canUserView = function(user, friendIds = []) {
  // Deleted posts cannot be viewed
  if (this.isDeleted) return false;
  
  // Public posts can be viewed by anyone
  if (this.visibility === 'public') return true;
  
  // Batch posts: user must be in same batch
  if (this.visibility === 'batch') {
    return user.batch === this.targetBatch;
  }
  
  // Friends posts: user must be author or friend
  if (this.visibility === 'friends') {
    if (this.author.toString() === user._id.toString()) return true;
    return friendIds.some(id => id.toString() === this.author.toString());
  }
  
  return false;
};

// ==================== STATIC METHODS ====================

/**
 * Get feed posts for a user (with pagination)
 * @param {Object} user - Current user
 * @param {Array} friendIds - Array of friend IDs
 * @param {Number} page - Page number
 * @param {Number} limit - Posts per page
 * @returns {Query}
 */
postSchema.statics.getFeedForUser = function(user, friendIds = [], page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  // Build query based on user's batch and friends
  const query = {
    isDeleted: false,
    $or: [
      { visibility: 'public' }, // All public posts
      { visibility: 'batch', targetBatch: user.batch }, // Batch posts
      { 
        visibility: 'friends', 
        $or: [
          { author: user._id }, // User's own posts
          { author: { $in: friendIds } } // Friends' posts
        ]
      }
    ]
  };
  
  return this.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'name profilePicture studentId batch role');
};

/**
 * Get posts by a specific user
 * @param {ObjectId} userId
 * @param {Number} page
 * @param {Number} limit
 * @returns {Query}
 */
postSchema.statics.getPostsByUser = function(userId, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  return this.find({ 
    author: userId, 
    isDeleted: false 
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'name profilePicture studentId batch role');
};

/**
 * Get posts for a specific batch
 * @param {String} batch
 * @param {Number} page
 * @param {Number} limit
 * @returns {Query}
 */
postSchema.statics.getBatchPosts = function(batch, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  
  return this.find({
    isDeleted: false,
    $or: [
      { visibility: 'public' },
      { visibility: 'batch', targetBatch: batch }
    ]
  })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'name profilePicture studentId batch role');
};

const Post = mongoose.model('Post', postSchema);

module.exports = Post;
