import User from '../models/User.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/api.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/tokens.js';
import { deriveBatchFromStudentId } from '../utils/validators.js';
import { ROLES, USER_STATUS } from '../config/constants.js';

const buildTokens = (user) => {
  const payload = { sub: user._id.toString(), role: user.role, status: user.status };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  return { accessToken, refreshToken };
};

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = ROLES.STUDENT, studentId, interests = [], about, headline } = req.body;
  if (!name || !email || !password) throw new ApiError(400, 'Name, email, and password are required');
  const exists = await User.findOne({ email });
  if (exists) throw new ApiError(400, 'Email already registered');

  const status = role === ROLES.ADMIN ? USER_STATUS.APPROVED : USER_STATUS.PENDING;
  const batch = studentId ? deriveBatchFromStudentId(studentId) : undefined;
  const idCardUrl = req.file ? `/uploads/${req.file.filename}` : undefined;

  const user = await User.create({
    name,
    email,
    password,
    role,
    studentId,
    batch,
    interests,
    about,
    headline,
    idCardUrl,
    status,
  });

  const tokens = buildTokens(user);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();

  res.status(201).json({ user: user.toSafeObject(), ...tokens });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) throw new ApiError(400, 'Invalid credentials');
  const match = await user.matchPassword(password);
  if (!match) throw new ApiError(400, 'Invalid credentials');
  if (user.status === USER_STATUS.BLOCKED) throw new ApiError(403, 'Account blocked');
  const tokens = buildTokens(user);
  user.lastLoginAt = new Date();
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();
  res.json({ user: user.toSafeObject(), ...tokens });
});

export const refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(401, 'Refresh token missing');
  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new ApiError(401, 'Invalid refresh token');
  }
  const user = await User.findById(payload.sub);
  if (!user) throw new ApiError(401, 'User not found');
  if (!user.refreshTokens.includes(refreshToken)) throw new ApiError(401, 'Refresh token revoked');
  const tokens = buildTokens(user);
  user.refreshTokens.push(tokens.refreshToken);
  await user.save();
  res.json({ user: user.toSafeObject(), ...tokens });
});

export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.json({ message: 'Logged out' });
  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.sub);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((t) => t !== refreshToken);
      await user.save();
    }
  } catch (err) {
    // ignore token errors on logout
  }
  res.json({ message: 'Logged out' });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});
