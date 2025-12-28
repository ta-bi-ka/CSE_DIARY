import { Router } from 'express';
import { getMessages, listChats, sendMessage, startChat } from '../controllers/chatController.js';
import { authRequired, approvedOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authRequired, approvedOnly);

router.get('/', listChats);
router.post('/start', startChat);
router.get('/:chatId/messages', getMessages);
router.post('/:chatId/messages', sendMessage);

export default router;
