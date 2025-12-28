const mongoose = require('mongoose');

/**
 * Notification Model
 * Represents system notifications for users
 */
const notificationSchema = new mongoose.Schema({
  // ==================== BASIC INFORMATION ====================
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Recipient is required']
  },
  
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User' // Can be null for system notifications
  },
  
  // ==================== NOTIFICATION DETAILS ====================
  type: {
    type: String,
    enum: {
      values: [
        'friend_request',
        'friend_request_accepted',
        'post_like',
        'post_comment',
        'session_registration',
        'session_reminder',
        'session_cancelled',
        'account_approved',
        'account_rejected',
        'mention',
        'system'
      ],
      message: 'Invalid notification type'
    },
    required: [true, 'Notification type is required']
  },
  
  message: {
    type: String,
    required: [true, 'Notification message is required'],
    trim: true,
    maxlength: [500, 'Message cannot exceed 500 characters']
  },
  
  // ==================== RELATED RESOURCES ====================
  relatedModel: {
    type: String,
    enum: ['Post', 'Comment', 'FriendRequest', 'AlumniSession', 'User', null]
  },
  
  relatedId: {
    type: mongoose.Schema.Types.ObjectId
  },
  
  // ==================== STATUS ====================
  isRead: {
    type: Boolean,
    default: false
  },
  
  readAt: {
    type: Date
  },
  
  // ==================== METADATA ====================
  data: {
    type: mongoose.Schema.Types.Mixed, // Additional data as JSON
    default: {}
  }
  
}, {
  timestamps: true
});

// ==================== INDEXES ====================
notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });
notificationSchema.index({ sender: 1, createdAt: -1 });
notificationSchema.index({ type: 1, createdAt: -1 });

// ==================== INSTANCE METHODS ====================

/**
 * Mark notification as read
 */
notificationSchema.methods.markAsRead = async function() {
  if (!this.isRead) {
    this.isRead = true;
    this.readAt = new Date();
    await this.save();
  }
  return this;
};

// ==================== STATIC METHODS ====================

/**
 * Get notifications for a user (with pagination)
 * @param {ObjectId} userId
 * @param {Number} page
 * @param {Number} limit
 * @returns {Query}
 */
notificationSchema.statics.getNotificationsForUser = function(userId, page = 1, limit = 20) {
  const skip = (page - 1) * limit;
  
  return this.find({ recipient: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('sender', 'name profilePicture studentId batch role');
};

/**
 * Get unread notifications for a user
 * @param {ObjectId} userId
 * @returns {Query}
 */
notificationSchema.statics.getUnreadNotifications = function(userId) {
  return this.find({ 
    recipient: userId, 
    isRead: false 
  })
    .sort({ createdAt: -1 })
    .populate('sender', 'name profilePicture studentId batch role');
};

/**
 * Get unread count for a user
 * @param {ObjectId} userId
 * @returns {Number}
 */
notificationSchema.statics.getUnreadCount = async function(userId) {
  return await this.countDocuments({
    recipient: userId,
    isRead: false
  });
};

/**
 * Mark all notifications as read for a user
 * @param {ObjectId} userId
 */
notificationSchema.statics.markAllAsRead = async function(userId) {
  await this.updateMany(
    {
      recipient: userId,
      isRead: false
    },
    {
      $set: {
        isRead: true,
        readAt: new Date()
      }
    }
  );
};

/**
 * Create a notification (helper method)
 * @param {Object} data - Notification data
 * @returns {Notification}
 */
notificationSchema.statics.createNotification = async function(data) {
  try {
    const notification = await this.create(data);
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
};

/**
 * Delete old read notifications (cleanup)
 * @param {Number} daysOld - Delete notifications older than this many days
 */
notificationSchema.statics.deleteOldNotifications = async function(daysOld = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysOld);
  
  const result = await this.deleteMany({
    isRead: true,
    readAt: { $lt: cutoffDate }
  });
  
  return result.deletedCount;
};

const Notification = mongoose.model('Notification', notificationSchema);

module.exports = Notification;
