const Notification = require('../models/Notification');

/**
 * Notification Helper Functions
 * Create notifications for various events
 */

// Store io instance for real-time notifications
let ioInstance = null;

/**
 * Initialize Socket.IO instance for notifications
 */
const initializeIO = (io) => {
  ioInstance = io;
};

/**
 * Emit notification via Socket.IO if available
 */
const emitNotificationToUser = async (userId, notification) => {
  if (ioInstance) {
    const { emitNotification, emitNotificationCount } = require('../socket/socketHandler');
    // Populate the notification before emitting
    await notification.populate('sender', 'name profilePicture studentId batch role');
    emitNotification(ioInstance, userId.toString(), notification);
    
    // Emit updated unread count
    const unreadCount = await Notification.getUnreadCount(userId);
    emitNotificationCount(ioInstance, userId.toString(), unreadCount);
  }
};

/**
 * Create Friend Request Notification
 * @param {ObjectId} senderId - User who sent the request
 * @param {ObjectId} receiverId - User who receives the request
 * @param {ObjectId} requestId - FriendRequest ID
 */
const notifyFriendRequest = async (senderId, receiverId, requestId) => {
  try {
    const notification = await Notification.create({
      recipient: receiverId,
      sender: senderId,
      type: 'friend_request',
      message: 'sent you a friend request',
      relatedModel: 'FriendRequest',
      relatedId: requestId
    });
    await emitNotificationToUser(receiverId, notification);
  } catch (error) {
    console.error('Failed to create friend request notification:', error);
  }
};

/**
 * Create Friend Request Accepted Notification
 * @param {ObjectId} senderId - User who accepted
 * @param {ObjectId} receiverId - User who receives notification (original sender)
 * @param {ObjectId} requestId - FriendRequest ID
 */
const notifyFriendRequestAccepted = async (senderId, receiverId, requestId) => {
  try {
    const notification = await Notification.create({
      recipient: receiverId,
      sender: senderId,
      type: 'friend_request_accepted',
      message: 'accepted your friend request',
      relatedModel: 'FriendRequest',
      relatedId: requestId
    });
    await emitNotificationToUser(receiverId, notification);
  } catch (error) {
    console.error('Failed to create friend request accepted notification:', error);
  }
};

/**
 * Create Post Like Notification
 * @param {ObjectId} likerId - User who liked
 * @param {ObjectId} postAuthorId - Post author
 * @param {ObjectId} postId - Post ID
 */
const notifyPostLike = async (likerId, postAuthorId, postId) => {
  // Don't notify if user liked their own post
  if (likerId.toString() === postAuthorId.toString()) {
    return;
  }
  
  try {
    const notification = await Notification.create({
      recipient: postAuthorId,
      sender: likerId,
      type: 'post_like',
      message: 'liked your post',
      relatedModel: 'Post',
      relatedId: postId
    });
    await emitNotificationToUser(postAuthorId, notification);
  } catch (error) {
    console.error('Failed to create post like notification:', error);
  }
};

/**
 * Create Comment Notification
 * @param {ObjectId} commenterId - User who commented
 * @param {ObjectId} postAuthorId - Post author
 * @param {ObjectId} postId - Post ID
 */
const notifyPostComment = async (commenterId, postAuthorId, postId) => {
  // Don't notify if user commented on their own post
  if (commenterId.toString() === postAuthorId.toString()) {
    return;
  }
  
  try {
    const notification = await Notification.create({
      recipient: postAuthorId,
      sender: commenterId,
      type: 'post_comment',
      message: 'commented on your post',
      relatedModel: 'Post',
      relatedId: postId
    });
    await emitNotificationToUser(postAuthorId, notification);
  } catch (error) {
    console.error('Failed to create comment notification:', error);
  }
};

/**
 * Create Session Registration Notification
 * @param {ObjectId} userId - User who registered
 * @param {ObjectId} hostId - Session host
 * @param {ObjectId} sessionId - AlumniSession ID
 */
const notifySessionRegistration = async (userId, hostId, sessionId) => {
  try {
    const notification = await Notification.create({
      recipient: hostId,
      sender: userId,
      type: 'session_registration',
      message: 'registered for your session',
      relatedModel: 'AlumniSession',
      relatedId: sessionId
    });
    await emitNotificationToUser(hostId, notification);
  } catch (error) {
    console.error('Failed to create session registration notification:', error);
  }
};

/**
 * Create Session Reminder Notifications
 * @param {Array} userIds - Array of registered user IDs
 * @param {ObjectId} sessionId - AlumniSession ID
 * @param {String} sessionTitle - Session title
 */
const notifySessionReminder = async (userIds, sessionId, sessionTitle) => {
  try {
    const notifications = userIds.map(userId => ({
      recipient: userId,
      sender: null, // System notification
      type: 'session_reminder',
      message: `Reminder: "${sessionTitle}" starts soon`,
      relatedModel: 'AlumniSession',
      relatedId: sessionId
    }));
    
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Failed to create session reminder notifications:', error);
  }
};

/**
 * Create Session Cancelled Notification
 * @param {Array} userIds - Array of registered user IDs
 * @param {ObjectId} sessionId - AlumniSession ID
 * @param {String} sessionTitle - Session title
 */
const notifySessionCancelled = async (userIds, sessionId, sessionTitle) => {
  try {
    const notifications = userIds.map(userId => ({
      recipient: userId,
      sender: null, // System notification
      type: 'session_cancelled',
      message: `Session "${sessionTitle}" has been cancelled`,
      relatedModel: 'AlumniSession',
      relatedId: sessionId
    }));
    
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Failed to create session cancelled notifications:', error);
  }
};

/**
 * Create Account Approved Notification
 * @param {ObjectId} userId - User whose account was approved
 */
const notifyAccountApproved = async (userId) => {
  try {
    const notification = await Notification.create({
      recipient: userId,
      sender: null, // System notification
      type: 'account_approved',
      message: 'Your account has been approved! Welcome to CSE Diary',
      relatedModel: 'User',
      relatedId: userId
    });
    await emitNotificationToUser(userId, notification);
  } catch (error) {
    console.error('Failed to create account approved notification:', error);
  }
};

/**
 * Create Account Rejected Notification
 * @param {ObjectId} userId - User whose account was rejected
 * @param {String} reason - Rejection reason
 */
const notifyAccountRejected = async (userId, reason) => {
  try {
    const notification = await Notification.create({
      recipient: userId,
      sender: null, // System notification
      type: 'account_rejected',
      message: `Your account was rejected. Reason: ${reason}`,
      relatedModel: 'User',
      relatedId: userId
    });
    await emitNotificationToUser(userId, notification);
  } catch (error) {
    console.error('Failed to create account rejected notification:', error);
  }
};

/**
 * Create System Notification (for announcements, etc.)
 * @param {Array|ObjectId} userIds - Single user ID or array of user IDs
 * @param {String} message - Notification message
 */
const notifySystem = async (userIds, message) => {
  try {
    const recipients = Array.isArray(userIds) ? userIds : [userIds];
    
    const notifications = recipients.map(userId => ({
      recipient: userId,
      sender: null,
      type: 'system',
      message: message,
      relatedModel: null,
      relatedId: null
    }));
    
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Failed to create system notification:', error);
  }
};

module.exports = {
  initializeIO,
  notifyFriendRequest,
  notifyFriendRequestAccepted,
  notifyPostLike,
  notifyPostComment,
  notifySessionRegistration,
  notifySessionReminder,
  notifySessionCancelled,
  notifyAccountApproved,
  notifyAccountRejected,
  notifySystem
};
