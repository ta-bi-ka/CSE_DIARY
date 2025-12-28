import { Router } from 'express';
import {
  addComment,
  createPost,
  deletePost,
  getFeed,
  getPost,
  reactToPost,
  updatePost,
} from '../controllers/postController.js';
import { authRequired, approvedOnly } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

router.use(authRequired, approvedOnly);

router.get('/', getFeed);
router.get('/:id', getPost);
router.post('/', upload.array('media', 5), createPost);
router.put('/:id', updatePost);
router.delete('/:id', deletePost);
router.post('/:id/react', reactToPost);
router.post('/:id/comments', addComment);

export default router;
