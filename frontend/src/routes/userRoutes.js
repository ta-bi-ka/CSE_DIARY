import { Router } from 'express';
import { getUser, listUsers, searchUsers, updateUser } from '../controllers/userController.js';
import { authRequired } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

router.use(authRequired);
router.get('/', listUsers);
router.get('/search', searchUsers);
router.get('/:id', getUser);
router.put('/:id', upload.single('avatar'), updateUser);

export default router;
