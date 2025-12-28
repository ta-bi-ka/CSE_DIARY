const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect, requireApproved } = require('../middlewares/auth');

/**
 * Notification Routes
 * Base path: /api/notifications
 */

// Authentication required
router.use(protect);
router.use(requireApproved);

router.get('/', notificationController.getNotifications);
router.get('/unread', notificationController.getUnreadNotifications);
router.get('/unread-count', notificationController.getUnreadCount);
router.put('/:notificationId/read', notificationController.markAsRead);
router.put('/mark-all-read', notificationController.markAllAsRead);

module.exports = router;
