const Notification = require('../models/Notification');
const { asyncHandler } = require('../middlewares/errorHandler');
const { emitNotification, emitNotificationCount } = require('../socket/socketHandler');

/**
 * NOTIFICATION CONTROLLER
 */

/**
 * @route   GET /api/notifications
 * @desc    Get notifications for logged-in user
 * @access  Private
 */
exports.getNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  
  const notifications = await Notification.getNotificationsForUser(req.userId, page, limit);
  const total = await Notification.countDocuments({ recipient: req.userId });
  const unreadCount = await Notification.getUnreadCount(req.userId);
  
  res.json({
    success: true,
    message: 'Notifications retrieved successfully',
    data: {
      notifications,
      unreadCount,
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
 * @route   GET /api/notifications/unread
 * @desc    Get unread notifications
 * @access  Private
 */
exports.getUnreadNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.getUnreadNotifications(req.userId);
  
  res.json({
    success: true,
    message: 'Unread notifications retrieved successfully',
    data: {
      notifications,
      count: notifications.length
    }
  });
});

/**
 * @route   PUT /api/notifications/:notificationId/read
 * @desc    Mark notification as read
 * @access  Private
 */
exports.markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOne({
    _id: req.params.notificationId,
    recipient: req.userId
  });
  
  if (!notification) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }
  
  await notification.markAsRead();
  
  res.json({
    success: true,
    message: 'Notification marked as read',
    data: {}
  });
});

/**
 * @route   PUT /api/notifications/mark-all-read
 * @desc    Mark all notifications as read
 * @access  Private
 */
exports.markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.markAllAsRead(req.userId);
  
  res.json({
    success: true,
    message: 'All notifications marked as read',
    data: {}
  });
});

/**
 * @route   GET /api/notifications/unread-count
 * @desc    Get unread notification count
 * @access  Private
 */
exports.getUnreadCount = asyncHandler(async (req, res) => {
  const unreadCount = await Notification.getUnreadCount(req.userId);
  
  res.json({
    success: true,
    message: 'Unread count retrieved successfully',
    data: { unreadCount }
  });
});
