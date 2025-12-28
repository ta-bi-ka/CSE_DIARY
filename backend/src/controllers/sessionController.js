const AlumniSession = require('../models/AlumniSession');
const SessionRegistration = require('../models/SessionRegistration');
const { notifySessionCancelled } = require('../utils/notifications');
const { validateIsWeekend } = require('../utils/validators');
const { asyncHandler } = require('../middlewares/errorHandler');

/**
 * ALUMNI SESSION CONTROLLER
 */

/**
 * @route   POST /api/sessions
 * @desc    Create alumni session (alumni only)
 * @access  Private/Alumni
 */
exports.createSession = asyncHandler(async (req, res) => {
  const {
    title, description, topic, sessionDate, startTime, endTime,
    duration, maxParticipants, mode, venue, meetingLink,
    targetAudience, targetBatch, prerequisites, tags
  } = req.body;
  
  // Validate weekend
  const weekendValidation = validateIsWeekend(sessionDate);
  if (!weekendValidation.isValid) {
    return res.status(400).json({
      success: false,
      message: weekendValidation.error
    });
  }
  
  const sessionData = {
    host: req.userId,
    title,
    description,
    topic,
    sessionDate,
    startTime,
    endTime,
    duration,
    maxParticipants: maxParticipants || 50,
    mode: mode || 'online',
    targetAudience: targetAudience || 'all'
  };
  
  if (venue) sessionData.venue = venue;
  if (meetingLink) sessionData.meetingLink = meetingLink;
  if (targetBatch) sessionData.targetBatch = targetBatch;
  if (prerequisites) sessionData.prerequisites = prerequisites;
  if (tags) sessionData.tags = tags;
  
  const session = await AlumniSession.create(sessionData);
  await session.populate('host', 'name profilePicture studentId batch currentCompany jobTitle');
  
  res.status(201).json({
    success: true,
    message: 'Session created successfully',
    data: { session }
  });
});

/**
 * @route   GET /api/sessions
 * @desc    Get all upcoming sessions
 * @access  Private
 */
exports.getUpcomingSessions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  
  const sessions = await AlumniSession.getUpcomingSessions(page, limit);
  const total = await AlumniSession.countDocuments({
    status: 'upcoming',
    sessionDate: { $gte: new Date() }
  });
  
  res.json({
    success: true,
    message: 'Upcoming sessions retrieved successfully',
    data: {
      sessions,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    }
  });
});

/**
 * @route   GET /api/sessions/:sessionId
 * @desc    Get session details
 * @access  Private
 */
exports.getSession = asyncHandler(async (req, res) => {
  const session = await AlumniSession.findById(req.params.sessionId)
    .populate('host', 'name profilePicture studentId batch currentCompany jobTitle');
  
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Session not found'
    });
  }
  
  // Check if user is registered
  const isRegistered = await SessionRegistration.isUserRegistered(session._id, req.userId);
  
  res.json({
    success: true,
    message: 'Session retrieved successfully',
    data: {
      session,
      isRegistered
    }
  });
});

/**
 * @route   PUT /api/sessions/:sessionId
 * @desc    Update session (host only)
 * @access  Private/Alumni
 */
exports.updateSession = asyncHandler(async (req, res) => {
  const session = await AlumniSession.findOne({
    _id: req.params.sessionId,
    host: req.userId
  });
  
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Session not found or you are not the host'
    });
  }
  
  const allowedUpdates = [
    'title', 'description', 'sessionDate', 'startTime', 'endTime',
    'maxParticipants', 'venue', 'meetingLink', 'prerequisites'
  ];
  
  Object.keys(req.body).forEach(key => {
    if (allowedUpdates.includes(key)) {
      session[key] = req.body[key];
    }
  });
  
  await session.save();
  await session.populate('host', 'name profilePicture studentId batch currentCompany jobTitle');
  
  res.json({
    success: true,
    message: 'Session updated successfully',
    data: { session }
  });
});

/**
 * @route   DELETE /api/sessions/:sessionId
 * @desc    Cancel session (host only)
 * @access  Private/Alumni
 */
exports.cancelSession = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  
  const session = await AlumniSession.findOne({
    _id: req.params.sessionId,
    host: req.userId
  });
  
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Session not found or you are not the host'
    });
  }
  
  await session.cancel(reason || 'Session cancelled by host');
  
  // Notify all registered users
  const registrations = await SessionRegistration.getSessionRegistrations(session._id);
  const userIds = registrations.map(reg => reg.user._id);
  
  if (userIds.length > 0) {
    await notifySessionCancelled(userIds, session._id, session.title);
  }
  
  res.json({
    success: true,
    message: 'Session cancelled successfully',
    data: {}
  });
});

/**
 * @route   POST /api/sessions/:sessionId/register
 * @desc    Register for session
 * @access  Private
 */
exports.registerForSession = asyncHandler(async (req, res) => {
  const registration = await SessionRegistration.registerUser(
    req.params.sessionId,
    req.userId
  );
  
  res.status(201).json({
    success: true,
    message: 'Registered for session successfully',
    data: { registration }
  });
});

/**
 * @route   DELETE /api/sessions/:sessionId/register
 * @desc    Cancel session registration
 * @access  Private
 */
exports.cancelRegistration = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  
  const registration = await SessionRegistration.findOne({
    session: req.params.sessionId,
    user: req.userId,
    status: 'registered'
  });
  
  if (!registration) {
    return res.status(404).json({
      success: false,
      message: 'Registration not found'
    });
  }
  
  await registration.cancelRegistration(reason || 'Cancelled by user');
  
  res.json({
    success: true,
    message: 'Registration cancelled successfully',
    data: {}
  });
});

/**
 * @route   GET /api/sessions/:sessionId/registrations
 * @desc    Get registrations for session (host only)
 * @access  Private/Alumni
 */
exports.getSessionRegistrations = asyncHandler(async (req, res) => {
  const session = await AlumniSession.findOne({
    _id: req.params.sessionId,
    host: req.userId
  });
  
  if (!session) {
    return res.status(404).json({
      success: false,
      message: 'Session not found or you are not the host'
    });
  }
  
  const registrations = await SessionRegistration.getSessionRegistrations(session._id);
  
  res.json({
    success: true,
    message: 'Session registrations retrieved successfully',
    data: {
      registrations,
      count: registrations.length
    }
  });
});

/**
 * @route   GET /api/sessions/my/registered
 * @desc    Get user's registered sessions
 * @access  Private
 */
exports.getMyRegisteredSessions = asyncHandler(async (req, res) => {
  const registrations = await SessionRegistration.getUserRegistrations(req.userId);
  
  res.json({
    success: true,
    message: 'Registered sessions retrieved successfully',
    data: {
      registrations,
      count: registrations.length
    }
  });
});

/**
 * @route   GET /api/sessions/my/hosted
 * @desc    Get sessions hosted by user (alumni only)
 * @access  Private/Alumni
 */
exports.getMyHostedSessions = asyncHandler(async (req, res) => {
  const sessions = await AlumniSession.getSessionsByHost(req.userId);
  
  res.json({
    success: true,
    message: 'Hosted sessions retrieved successfully',
    data: {
      sessions,
      count: sessions.length
    }
  });
});
