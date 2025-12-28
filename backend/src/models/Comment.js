const mongoose = require('mongoose');

/**
 * Comment Model
 * Represents comments on posts
 */
const commentSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: [true, 'Post reference is required']
  },
  
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Author is required']
  },
  
  content: {
    type: String,
    required: [true, 'Comment content is required'],
    trim: true,
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  
  // ==================== STATUS ====================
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
commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ author: 1, createdAt: -1 });
commentSchema.index({ isDeleted: 1 });

// ==================== INSTANCE METHODS ====================

/**
 * Soft delete a comment
 */
commentSchema.methods.softDelete = function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// ==================== STATIC METHODS ====================

/**
 * Get comments for a specific post
 * @param {ObjectId} postId
 * @param {Number} page
 * @param {Number} limit
 * @returns {Query}
 */
commentSchema.statics.getCommentsForPost = function(postId, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  
  return this.find({ 
    post: postId, 
    isDeleted: false 
  })
    .sort({ createdAt: 1 }) // Oldest first
    .skip(skip)
    .limit(limit)
    .populate('author', 'name profilePicture studentId batch role');
};

const Comment = mongoose.model('Comment', commentSchema);

module.exports = Comment;
