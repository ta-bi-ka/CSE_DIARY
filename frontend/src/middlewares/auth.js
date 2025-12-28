import User from '../models/User.js';
import { verifyAccessToken } from '../utils/tokens.js';
import { ApiError } from '../utils/api.js';
import { ensureApproved } from '../utils/validators.js';
import { USER_STATUS } from '../config/constants.js';

export const authRequired = async (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.split(' ')[1] : null;
  if (!token) return next(new ApiError(401, 'Unauthorized'));
  try {
    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub);
    if (!user) return next(new ApiError(401, 'Unauthorized'));
    if (user.status === USER_STATUS.BLOCKED) return next(new ApiError(403, 'Account blocked'));
    req.user = user;
    next();
  } catch (err) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
};

export const approvedOnly = (req, res, next) => {
  if (!ensureApproved(req.user)) return next(new ApiError(403, 'Approval required'));
  next();
};

export const requireRoles = (...roles) => (req, res, next) => {
  if (!req.user) return next(new ApiError(401, 'Unauthorized'));
  if (!roles.includes(req.user.role)) return next(new ApiError(403, 'Insufficient role'));
  next();
};
