import { Router } from 'express';
import { register, login, refresh, logout, me } from '../controllers/authController.js';
import { authRequired } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

router.post('/register', upload.single('idCard'), register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);
router.get('/me', authRequired, me);

export default router;
