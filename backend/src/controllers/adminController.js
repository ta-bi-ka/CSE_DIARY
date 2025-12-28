const User = require('../models/User');
const Post = require('../models/Post');
const { notifyAccountApproved, notifyAccountRejected } = require('../utils/notifications');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * ADMIN CONTROLLER
 * Handles admin-only operations
 */

/**
 * @route   GET /api/admin/pending-users
 * @desc    Get all pending user registrations
 * @access  Private/Admin
 */
exports.getPendingUsers = asyncHandler(async (req, res) => {
  const pendingUsers = await User.findPending()
    .select('-password -refreshToken')
    .sort({ createdAt: -1 });
  
  res.json({
    success: true,
    message: 'Pending users retrieved successfully',
    data: {
      users: pendingUsers,
      count: pendingUsers.length
    }
  });
});

/**
 * @route   PUT /api/admin/approve-user/:userId
 * @desc    Approve pending user
 * @access  Private/Admin
 */
exports.approveUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  
  if (user.status === 'approved') {
    return res.status(400).json({
      success: false,
      message: 'User is already approved'
    });
  }
  
  user.status = 'approved';
  user.rejectionReason = undefined;
  await user.save();
  
  // Send notification
  await notifyAccountApproved(user._id);
  
  res.json({
    success: true,
    message: 'User approved successfully',
    data: { user }
  });
});

/**
 * @route   PUT /api/admin/reject-user/:userId
 * @desc    Reject pending user
 * @access  Private/Admin
 */
exports.rejectUser = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const user = await User.findById(req.params.userId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  
  if (user.status === 'rejected') {
    return res.status(400).json({
      success: false,
      message: 'User is already rejected'
    });
  }
  
  user.status = 'rejected';
  user.rejectionReason = reason || 'No reason provided';
  await user.save();
  
  // Send notification
  await notifyAccountRejected(user._id, user.rejectionReason);
  
  res.json({
    success: true,
    message: 'User rejected',
    data: { user }
  });
});

/**
 * @route   DELETE /api/admin/delete-post/:postId
 * @desc    Delete any post (admin moderation)
 * @access  Private/Admin
 */
exports.deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.postId);
  
  if (!post) {
    return res.status(404).json({
      success: false,
      message: 'Post not found'
    });
  }
  
  await post.softDelete(req.userId);
  
  res.json({
    success: true,
    message: 'Post deleted successfully',
    data: {}
  });
});

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with filters
 * @access  Private/Admin
 */
exports.getAllUsers = asyncHandler(async (req, res) => {
  const { status, role, batch, page = 1, limit = 20 } = req.query;
  
  const query = {};
  if (status) query.status = status;
  if (role) query.role = role;
  if (batch) query.batch = batch;
  
  const skip = (page - 1) * limit;
  
  const users = await User.find(query)
    .select('-password -refreshToken')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parseInt(limit));
  
  const total = await User.countDocuments(query);
  
  res.json({
    success: true,
    message: 'Users retrieved successfully',
    data: {
      users,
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
 * @route   PUT /api/admin/block-user/:userId
 * @desc    Block/unblock user
 * @access  Private/Admin
 */
exports.toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  
  if (user.role === 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Cannot block admin users'
    });
  }
  
  // Toggle between approved and rejected
  user.status = user.status === 'approved' ? 'rejected' : 'approved';
  user.rejectionReason = user.status === 'rejected' ? 'Blocked by admin' : undefined;
  await user.save();
  
  res.json({
    success: true,
    message: `User ${user.status === 'rejected' ? 'blocked' : 'unblocked'} successfully`,
    data: { user }
  });
});
