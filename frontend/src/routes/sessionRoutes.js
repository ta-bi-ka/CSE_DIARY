import { Router } from 'express';
import { createSession, listSessions, myRegistrations, registerSession } from '../controllers/sessionController.js';
import { authRequired, approvedOnly } from '../middlewares/auth.js';

const router = Router();

router.use(authRequired, approvedOnly);

router.get('/', listSessions);
router.post('/', createSession);
router.post('/:id/register', registerSession);
router.get('/me/registrations', myRegistrations);

export default router;
