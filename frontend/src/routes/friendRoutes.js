import { Router } from 'express';
import {
  acceptRequest,
  cancelRequest,
  getFriends,
  getRequests,
  rejectRequest,
  sendRequest,
  unfriend,
} from '../controllers/friendController.js';
import { authRequired, approvedOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authRequired, approvedOnly);

router.get('/', getFriends);
router.get('/requests', getRequests);
router.post('/request', sendRequest);
router.post('/request/:id/accept', acceptRequest);
router.post('/request/:id/reject', rejectRequest);
router.post('/request/:id/cancel', cancelRequest);
router.post('/unfriend', unfriend);

export default router;
