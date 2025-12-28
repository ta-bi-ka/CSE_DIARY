const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect, requireAdmin, requireApproved } = require('../middlewares/auth');

/**
 * Admin Routes
 * Base path: /api/admin
 * All routes require admin authentication
 */

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireAdmin);

// User management
router.get('/pending-users', adminController.getPendingUsers);
router.put('/approve-user/:userId', adminController.approveUser);
router.put('/reject-user/:userId', adminController.rejectUser);
router.put('/block-user/:userId', adminController.toggleBlockUser);
router.get('/users', adminController.getAllUsers);

// Content moderation
router.delete('/delete-post/:postId', adminController.deletePost);

module.exports = router;
