const express = require('express');
const router = express.Router();
const sessionController = require('../controllers/sessionController');
const { protect, requireApproved, requireAlumni } = require('../middlewares/auth');

/**
 * Alumni Session Routes
 * Base path: /api/sessions
 */

// Authentication required
router.use(protect);
router.use(requireApproved);

// Public to approved members
router.get('/', sessionController.getUpcomingSessions);
router.get('/my/registered', sessionController.getMyRegisteredSessions);
router.get('/:sessionId', sessionController.getSession);
router.post('/:sessionId/register', sessionController.registerForSession);
router.delete('/:sessionId/register', sessionController.cancelRegistration);

// Alumni only
router.post('/', requireAlumni, sessionController.createSession);
router.get('/my/hosted', requireAlumni, sessionController.getMyHostedSessions);
router.put('/:sessionId', requireAlumni, sessionController.updateSession);
router.delete('/:sessionId', requireAlumni, sessionController.cancelSession);
router.get('/:sessionId/registrations', requireAlumni, sessionController.getSessionRegistrations);

module.exports = router;
