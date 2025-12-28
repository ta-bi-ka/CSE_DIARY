const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Reaction = require('../models/Reaction');
const Friendship = require('../models/Friendship');
const { notifyPostLike, notifyPostComment } = require('../utils/notifications');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * POST CONTROLLER
 */

/**
 * @route   POST /api/posts
 * @desc    Create new post
 * @access  Private
 */
exports.createPost = asyncHandler(async (req, res) => {
  const { content, visibility, targetBatch } = req.body;
  
  const postData = {
    author: req.userId,
    content,
    visibility: visibility || 'public'
  };
  
  // Handle images
  if (req.files && req.files.length > 0) {
    postData.images = req.files.map(file => file.path);
  }
  
  if (visibility === 'batch' && targetBatch) {
    postData.targetBatch = targetBatch;
  }
  
  const post = await Post.create(postData);
  await post.populate('author', 'name profilePicture studentId batch role');
  
  // Update user's post count
  await post.author.updateOne({ $inc: { postsCount: 1 } });
  
  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    data: { post }
  });
});

/**
 * @route   GET /api/posts/feed
 * @desc    Get user's feed (public, batch, friends posts)
 * @access  Private
 */
exports.getFeed = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  
  // Get user's friend IDs
  const friendIds = await Friendship.getFriendIds(req.userId);
  
  const posts = await Post.getFeedForUser(req.user, friendIds, page, limit);
  const total = await Post.countDocuments({
    isDeleted: false,
    $or: [
      { visibility: 'public' },
      { visibility: 'batch', targetBatch: req.user.batch },
      { visibility: 'friends', author: { $in: [...friendIds, req.userId] } }
    ]
  });
  
  res.json({
    success: true,
    message: 'Feed retrieved successfully',
    data: {
      posts,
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
 * @route   GET /api/posts/:postId
 * @desc    Get single post by ID
 * @access  Private
 */
exports.getPost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({
    _id: req.params.postId,
    isDeleted: false
  }).populate('author', 'name profilePicture studentId batch role');
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  // Check if user can view this post
  const friendIds = await Friendship.getFriendIds(req.userId);
  const canView = post.canUserView(req.user, friendIds);
  
  if (!canView) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to view this post'
    });
  }
  
  res.json({
    success: true,
    message: 'Post retrieved successfully',
    data: { post }
  });
});

/**
 * @route   PUT /api/posts/:postId
 * @desc    Update post
 * @access  Private
 */
exports.updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({
    _id: req.params.postId,
    author: req.userId,
    isDeleted: false
  });
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found or you are not the author'
    });
  }
  
  const { content, visibility } = req.body;
  
  if (content) post.content = content;
  if (visibility) post.visibility = visibility;
  
  await post.save();
  await post.populate('author', 'name profilePicture studentId batch role');
  
  res.json({
    success: true,
    message: 'Post updated successfully',
    data: { post }
  });
});

/**
 * @route   DELETE /api/posts/:postId
 * @desc    Delete own post
 * @access  Private
 */
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findOne({
    _id: req.params.postId,
    author: req.userId,
    isDeleted: false
  });
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found or you are not the author'
    });
  }
  
  await post.softDelete(req.userId);
  
  // Decrement user's post count
  await post.author.updateOne({ $inc: { postsCount: -1 } });
  
  res.json({
    success: true,
    message: 'Post deleted successfully',
    data: {}
  });
});

/**
 * @route   POST /api/posts/:postId/like
 * @desc    Toggle like on post
 * @access  Private
 */
exports.toggleLike = asyncHandler(async (req, res) => {
  const post = await Post.findOne({
    _id: req.params.postId,
    isDeleted: false
  });
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  const result = await Reaction.toggleReaction(post._id, req.userId, 'like');
  
  // Send notification if like was added
  if (result.action === 'added') {
    await notifyPostLike(req.userId, post.author, post._id);
  }
  
  res.json({
    success: true,
    message: result.action === 'added' ? 'Post liked' : 'Like removed',
    data: {
      action: result.action,
      likesCount: post.likesCount + (result.action === 'added' ? 1 : -1)
    }
  });
});

/**
 * @route   GET /api/posts/:postId/likes
 * @desc    Get users who liked a post
 * @access  Private
 */
exports.getPostLikes = asyncHandler(async (req, res) => {
  const reactions = await Reaction.getPostReactions(req.params.postId);
  
  res.json({
    success: true,
    message: 'Post likes retrieved successfully',
    data: {
      reactions,
      count: reactions.length
    }
  });
});

/**
 * @route   POST /api/posts/:postId/comments
 * @desc    Add comment to post
 * @access  Private
 */
exports.addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  
  const post = await Post.findOne({
    _id: req.params.postId,
    isDeleted: false
  });
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  const comment = await Comment.create({
    post: post._id,
    author: req.userId,
    content
  });
  
  await comment.populate('author', 'name profilePicture studentId batch role');
  
  // Increment comment count
  post.commentsCount += 1;
  await post.save();
  
  // Send notification
  await notifyPostComment(req.userId, post.author, post._id);
  
  res.status(201).json({
    success: true,
    message: 'Comment added successfully',
    data: { comment }
  });
});

/**
 * @route   GET /api/posts/:postId/comments
 * @desc    Get comments for a post
 * @access  Private
 */
exports.getComments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  const comments = await Comment.getCommentsForPost(req.params.postId, page, limit);
  const total = await Comment.countDocuments({
    post: req.params.postId,
    isDeleted: false
  });
  
  res.json({
    success: true,
    message: 'Comments retrieved successfully',
    data: {
      comments,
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
 * @route   DELETE /api/posts/:postId/comments/:commentId
 * @desc    Delete own comment
 * @access  Private
 */
exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findOne({
    _id: req.params.commentId,
    author: req.userId,
    isDeleted: false
  });
  
  if (!comment) {
    return res.status(404).json({
      success: false,
      message: 'Comment not found or you are not the author'
    });
  }
  
  await comment.softDelete();
  
  // Decrement comment count
  await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });
  
  res.json({
    success: true,
    message: 'Comment deleted successfully',
    data: {}
  });
});

/**
 * @route   GET /api/posts/batch/:batch
 * @desc    Get posts for specific batch
 * @access  Private
 */
exports.getBatchPosts = asyncHandler(async (req, res) => {
  const { batch } = req.params;
  const { page = 1, limit = 10 } = req.query;
  
  const posts = await Post.getBatchPosts(batch, page, limit);
  
  res.json({
    success: true,
    message: 'Batch posts retrieved successfully',
    data: { posts }
  });
});
