import { Router } from 'express';
import {
  deleteNotification,
  listNotifications,
  markAllRead,
  markRead,
  unreadCount,
} from '../controllers/notificationController.js';
import { authRequired, approvedOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authRequired, approvedOnly);

router.get('/', listNotifications);
router.get('/unread-count', unreadCount);
router.put('/read-all', markAllRead);
router.put('/:notificationId/read', markRead);
router.delete('/:notificationId', deleteNotification);

export default router;
