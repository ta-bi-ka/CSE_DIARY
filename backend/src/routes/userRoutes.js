const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect, requireApproved } = require('../middlewares/auth');
const { uploadProfilePicture } = require('../middlewares/upload');

/**
 * User/Profile Routes
 * Base path: /api/users
 */

// All routes require authentication and approved status
router.use(protect);
router.use(requireApproved);

// Profile operations
router.get('/profile/:userId', userController.getUserProfile);
router.put('/profile', uploadProfilePicture, userController.updateProfile);

// Search and discovery
router.get('/search', userController.searchUsers);
router.get('/batch/:batch', userController.getUsersByBatch);

// User posts
router.get('/:userId/posts', userController.getUserPosts);

module.exports = router;
