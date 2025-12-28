const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect, requireApproved } = require('../middlewares/auth');

/**
 * Chat Routes
 * Base path: /api/chat
 */

// All routes require authentication and approved status
router.use(protect);
router.use(requireApproved);

// Chat operations
router.get('/', chatController.getChats);
router.get('/unread-count', chatController.getUnreadCount);
router.post('/:userId', chatController.createOrGetChat);

// Message operations
router.get('/:chatId/messages', chatController.getMessages);
router.post('/:chatId/messages', chatController.sendMessage);
router.put('/messages/:messageId/read', chatController.markMessageAsRead);

module.exports = router;
