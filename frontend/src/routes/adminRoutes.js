import { Router } from 'express';
import { approveUser, blockUser, deletePost, listPending, listUsers, rejectUser } from '../controllers/adminController.js';
import { authRequired, requireRoles } from '../middlewares/auth.js';

const router = Router();

router.use(authRequired, requireRoles('admin'));

router.get('/pending', listPending);
router.get('/users', listUsers);
router.patch('/approve/:id', approveUser);
router.patch('/reject/:id', rejectUser);
router.patch('/block/:id', blockUser);
router.delete('/posts/:id', deletePost);

export default router;
