const express = require('express');
const router = express.Router();
const friendController = require('../controllers/friendController');
const { protect, requireApproved } = require('../middlewares/auth');

/**
 * Friend/Connection Routes
 * Base path: /api/friends
 */

// All routes require authentication and approved status
router.use(protect);
router.use(requireApproved);

// Friend request operations
router.post('/request/:receiverId', friendController.sendFriendRequest);
router.put('/accept/:requestId', friendController.acceptFriendRequest);
router.put('/reject/:requestId', friendController.rejectFriendRequest);

// Get requests
router.get('/requests/received', friendController.getReceivedRequests);
router.get('/requests/sent', friendController.getSentRequests);

// Friends list operations
router.get('/', friendController.getFriends);
router.delete('/:friendId', friendController.unfriend);

module.exports = router;
