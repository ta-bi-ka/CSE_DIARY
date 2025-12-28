const FriendRequest = require('../models/FriendRequest');
const Friendship = require('../models/Friendship');
const { notifyFriendRequest } = require('../utils/notifications');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * FRIEND REQUEST CONTROLLER
 */

/**
 * @route   POST /api/friends/request/:receiverId
 * @desc    Send friend request
 * @access  Private
 */
exports.sendFriendRequest = asyncHandler(async (req, res) => {
  const { receiverId } = req.params;
  const { message } = req.body;
  
  // Can't send request to yourself
  if (receiverId === req.userId.toString()) {
    return res.status(400).json({
      success: false,
      message: 'Cannot send friend request to yourself'
    });
  }
  
  // Check if already friends
  const areFriends = await Friendship.areFriends(req.userId, receiverId);
  if (areFriends) {
    return res.status(400).json({
      success: false,
      message: 'Already friends with this user'
    });
  }
  
  // Check if request already exists
  const existingRequest = await FriendRequest.requestExists(req.userId, receiverId);
  if (existingRequest) {
    return res.status(400).json({
      success: false,
      message: 'Friend request already sent or received'
    });
  }
  
  // Create friend request
  const friendRequest = await FriendRequest.create({
    sender: req.userId,
    receiver: receiverId,
    message: message || ''
  });
  
  // Send notification
  await notifyFriendRequest(req.userId, receiverId, friendRequest._id);
  
  res.status(201).json({
    success: true,
    message: 'Friend request sent successfully',
    data: { friendRequest }
  });
});

/**
 * @route   PUT /api/friends/accept/:requestId
 * @desc    Accept friend request
 * @access  Private
 */
exports.acceptFriendRequest = asyncHandler(async (req, res) => {
  const friendRequest = await FriendRequest.findOne({
    _id: req.params.requestId,
    receiver: req.userId,
    status: 'pending'
  }).populate('sender', 'name profilePicture studentId batch');
  
  if (!friendRequest) {
    return res.status(404).json({
      success: false,
      message: 'Friend request not found'
    });
  }
  
  await friendRequest.accept();
  
  res.json({
    success: true,
    message: 'Friend request accepted',
    data: { friendRequest }
  });
});

/**
 * @route   PUT /api/friends/reject/:requestId
 * @desc    Reject friend request
 * @access  Private
 */
exports.rejectFriendRequest = asyncHandler(async (req, res) => {
  const friendRequest = await FriendRequest.findOne({
    _id: req.params.requestId,
    receiver: req.userId,
    status: 'pending'
  });
  
  if (!friendRequest) {
    return res.status(404).json({
      success: false,
      message: 'Friend request not found'
    });
  }
  
  await friendRequest.reject();
  
  res.json({
    success: true,
    message: 'Friend request rejected',
    data: {}
  });
});

/**
 * @route   GET /api/friends/requests/received
 * @desc    Get received pending friend requests
 * @access  Private
 */
exports.getReceivedRequests = asyncHandler(async (req, res) => {
  const requests = await FriendRequest.getPendingRequests(req.userId);
  
  res.json({
    success: true,
    message: 'Received friend requests retrieved successfully',
    data: {
      requests,
      count: requests.length
    }
  });
});

/**
 * @route   GET /api/friends/requests/sent
 * @desc    Get sent pending friend requests
 * @access  Private
 */
exports.getSentRequests = asyncHandler(async (req, res) => {
  const requests = await FriendRequest.getSentRequests(req.userId);
  
  res.json({
    success: true,
    message: 'Sent friend requests retrieved successfully',
    data: {
      requests,
      count: requests.length
    }
  });
});

/**
 * @route   GET /api/friends
 * @desc    Get user's friends list
 * @access  Private
 */
exports.getFriends = asyncHandler(async (req, res) => {
  const friends = await Friendship.getFriendsForUser(req.userId);
  
  res.json({
    success: true,
    message: 'Friends list retrieved successfully',
    data: {
      friends,
      count: friends.length
    }
  });
});

/**
 * @route   DELETE /api/friends/:friendId
 * @desc    Unfriend a user
 * @access  Private
 */
exports.unfriend = asyncHandler(async (req, res) => {
  const { friendId } = req.params;
  
  // Find friendship
  const [smallerId, largerId] = [req.userId.toString(), friendId].sort();
  const friendship = await Friendship.findOne({
    user1: smallerId,
    user2: largerId,
    isActive: true
  });
  
  if (!friendship) {
    return res.status(404).json({
      success: false,
      message: 'Friendship not found'
    });
  }
  
  await friendship.unfriend(req.userId);
  
  res.json({
    success: true,
    message: 'Unfriended successfully',
    data: {}
  });
});
