import User from '../models/User.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { INTERESTS, ROLES } from '../config/constants.js';

export const listUsers = asyncHandler(async (req, res) => {
  const { batch, role } = req.query;
  const query = {};
  if (batch) query.batch = batch;
  if (role) query.role = role;
  const users = await User.find(query).select('-password -refreshTokens');
  res.json({ users });
});

export const searchUsers = asyncHandler(async (req, res) => {
  const { name, batch, role, interest } = req.query;
  const query = {};
  if (name) query.name = { $regex: name, $options: 'i' };
  if (batch) query.batch = batch;
  if (role) query.role = role;
  if (interest && INTERESTS.includes(interest)) query.interests = interest;
  const users = await User.find(query).select('-password -refreshTokens');
  res.json({ users });
});

export const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password -refreshTokens');
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user });
});

export const updateUser = asyncHandler(async (req, res) => {
  const targetId = req.params.id;
  if (targetId !== req.user.id && req.user.role !== ROLES.ADMIN) throw new ApiError(403, 'Forbidden');
  const allowed = ['name', 'about', 'headline', 'interests', 'skills', 'links', 'location', 'phone'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });
  if (req.file) updates.avatarUrl = `/uploads/${req.file.filename}`;
  const user = await User.findByIdAndUpdate(targetId, updates, { new: true });
  if (!user) throw new ApiError(404, 'User not found');
  res.json({ user: user.toSafeObject() });
});
