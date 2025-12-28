const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { protect, requireApproved } = require('../middlewares/auth');
const { uploadPostImages } = require('../middlewares/upload');

/**
 * Post Routes
 * Base path: /api/posts
 */

// All routes require authentication and approved status
router.use(protect);
router.use(requireApproved);

// Post CRUD operations
router.post('/', uploadPostImages, postController.createPost);
router.get('/feed', postController.getFeed);
router.get('/batch/:batch', postController.getBatchPosts);
router.get('/:postId', postController.getPost);
router.put('/:postId', postController.updatePost);
router.delete('/:postId', postController.deletePost);

// Post interactions
router.post('/:postId/like', postController.toggleLike);
router.get('/:postId/likes', postController.getPostLikes);
router.post('/:postId/comments', postController.addComment);
router.get('/:postId/comments', postController.getComments);
router.delete('/:postId/comments/:commentId', postController.deleteComment);

module.exports = router;
