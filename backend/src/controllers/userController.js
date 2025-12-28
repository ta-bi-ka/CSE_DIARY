const User = require('../models/User');
const Friendship = require('../models/Friendship');
const Post = require('../models/Post');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * USER/PROFILE CONTROLLER
 * Handles user profile operations
 */

/**
 * @route   GET /api/users/profile/:userId
 * @desc    Get user profile by ID
 * @access  Private
 */
exports.getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({
    _id: req.params.userId,
    status: 'approved'
  }).select('-password -refreshToken');
  
  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }
  
  // Check if they are friends
  const areFriends = await Friendship.areFriends(req.userId, user._id);
  
  // Get mutual friends count
  const mutualFriends = await Friendship.getMutualFriends(req.userId, user._id);
  
  res.json({
    success: true,
    message: 'User profile retrieved successfully',
    data: {
      user,
      areFriends,
      mutualFriendsCount: mutualFriends.length
    }
  });
});

/**
 * @route   PUT /api/users/profile
 * @desc    Update own profile
 * @access  Private
 */
exports.updateProfile = asyncHandler(async (req, res) => {
  const allowedUpdates = [
    'name', 'bio', 'phoneNumber', 'linkedinUrl', 'githubUrl',
    'interests', 'currentCompany', 'jobTitle', 'graduationYear', 'location'
  ];
  
  const updates = {};
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      updates[key] = req.body[key];
    }
  });
  
  // Handle profile picture upload
  if (req.file) {
    updates.profilePicture = req.file.path;
  }
  
  const user = await User.findByIdAndUpdate(
    req.userId,
    updates,
    { new: true, runValidators: true }
  ).select('-password -refreshToken');
  
  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user }
  });
});

/**
 * @route   GET /api/users/search
 * @desc    Search users
 * @access  Private
 */
exports.searchUsers = asyncHandler(async (req, res) => {
  const { q, batch, role, interests, page = 1, limit = 20 } = req.query;
  
  const query = { status: 'approved' };
  
  // Text search on name
  if (q) {
    query.$or = [
      { name: { $regex: q, $options: 'i' } },
      { email: { $regex: q, $options: 'i' } }
    ];
  }
  
  if (batch) query.batch = batch;
  if (role) query.role = role;
  
  // Interest filter
  if (interests) {
    const interestArray = interests.split(',');
    interestArray.forEach(interest => {
      query[`interests.${interest}`] = true;
    });
  }
  
  const skip = (page - 1) * limit;
  
  const users = await User.find(query)
    .select('name email studentId batch role profilePicture interests currentCompany jobTitle')
    .sort({ name: 1 })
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
 * @route   GET /api/users/batch/:batch
 * @desc    Get users by batch
 * @access  Private
 */
exports.getUsersByBatch = asyncHandler(async (req, res) => {
  const { batch } = req.params;
  const { page = 1, limit = 20 } = req.query;
  
  const skip = (page - 1) * limit;
  
  const users = await User.find({
    batch,
    status: 'approved'
  })
    .select('name email studentId role profilePicture interests')
    .sort({ name: 1 })
    .skip(skip)
    .limit(parseInt(limit));
  
  const total = await User.countDocuments({ batch, status: 'approved' });
  
  res.json({
    success: true,
    message: 'Users by batch retrieved successfully',
    data: {
      users,
      batch,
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
 * @route   GET /api/users/:userId/posts
 * @desc    Get posts by specific user
 * @access  Private
 */
exports.getUserPosts = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const { page = 1, limit = 10 } = req.query;
  
  const posts = await Post.getPostsByUser(userId, page, limit);
  const total = await Post.countDocuments({ author: userId, isDeleted: false });
  
  res.json({
    success: true,
    message: 'User posts retrieved successfully',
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
