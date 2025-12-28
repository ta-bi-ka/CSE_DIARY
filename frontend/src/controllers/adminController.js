import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Reaction from '../models/Reaction.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { USER_STATUS } from '../config/constants.js';

export const listPending = asyncHandler(async (_req, res) => {
  const users = await User.find({ status: USER_STATUS.PENDING }).select('-password -refreshTokens');
  res.json({ users });
});

export const listUsers = asyncHandler(async (req, res) => {
  const { status, role } = req.query;
  const query = {};
  if (status) query.status = status;
  if (role) query.role = role;
  const users = await User.find(query).select('-password -refreshTokens');
  res.json({ users });
});

export const approveUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  user.status = USER_STATUS.APPROVED;
  await user.save();
  res.json({ user: user.toSafeObject() });
});

export const rejectUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  user.status = USER_STATUS.REJECTED;
  await user.save();
  res.json({ user: user.toSafeObject() });
});

export const blockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');
  user.status = USER_STATUS.BLOCKED;
  user.blocked = true;
  await user.save();
  res.json({ user: user.toSafeObject() });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  await Comment.deleteMany({ post: post._id });
  await Reaction.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ message: 'Post removed' });
});
