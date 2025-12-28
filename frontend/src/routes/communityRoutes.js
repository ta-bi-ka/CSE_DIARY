import { Router } from 'express';
import {
  getAnnouncements,
  getCommunity,
  joinCommunity,
  postAnnouncement,
} from '../controllers/communityController.js';
import { authRequired, approvedOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authRequired, approvedOnly);

router.post('/join', joinCommunity);
router.get('/:batch', getCommunity);
router.get('/:batch/announcements', getAnnouncements);
router.post('/:batch/announcements', postAnnouncement);

export default router;
