import AlumniSession from '../models/AlumniSession.js';
import SessionRegistration from '../models/SessionRegistration.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ROLES, NOTIFICATION_TYPES } from '../config/constants.js';
import { pushNotification } from '../utils/notifications.js';

const ensureWeekend = (date) => {
  const day = date.getUTCDay();
  if (day !== 6 && day !== 0) throw new ApiError(400, 'Sessions must be on weekends');
};

export const listSessions = asyncHandler(async (_req, res) => {
  const sessions = await AlumniSession.find().sort({ scheduledAt: 1 }).populate('host', 'name avatarUrl');
  res.json({ sessions });
});

export const createSession = asyncHandler(async (req, res) => {
  if (req.user.role !== ROLES.ALUMNI && req.user.role !== ROLES.ADMIN) throw new ApiError(403, 'Only alumni or admins can host');
  const { title, description, scheduledAt, durationMinutes = 60, meetingLink, capacity = 200 } = req.body;
  if (!title || !description || !scheduledAt) throw new ApiError(400, 'Missing fields');
  const date = new Date(scheduledAt);
  ensureWeekend(date);
  const session = await AlumniSession.create({
    host: req.user.id,
    title,
    description,
    scheduledAt: date,
    durationMinutes,
    meetingLink,
    capacity,
  });
  res.status(201).json({ session });
});

export const registerSession = asyncHandler(async (req, res) => {
  const session = await AlumniSession.findById(req.params.id);
  if (!session) throw new ApiError(404, 'Session not found');
  const existing = await SessionRegistration.countDocuments({ session: session._id });
  if (existing >= session.capacity) throw new ApiError(400, 'Session full');
  const registration = await SessionRegistration.create({ session: session._id, user: req.user.id });
  await pushNotification({
    user: session.host,
    type: NOTIFICATION_TYPES.SESSION,
    title: 'New registration',
    body: `${req.user.name} registered for ${session.title}`,
    data: { sessionId: session._id },
  });
  res.status(201).json({ registration });
});

export const myRegistrations = asyncHandler(async (req, res) => {
  const regs = await SessionRegistration.find({ user: req.user.id }).populate('session');
  res.json({ registrations: regs });
});
