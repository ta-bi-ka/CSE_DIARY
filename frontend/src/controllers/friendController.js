import FriendRequest from '../models/FriendRequest.js';
import User from '../models/User.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { FRIEND_REQUEST_STATUS, NOTIFICATION_TYPES } from '../config/constants.js';
import { pushNotification } from '../utils/notifications.js';

export const getFriends = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('friends', 'name email role batch avatarUrl');
  res.json({ friends: user.friends });
});

export const getRequests = asyncHandler(async (req, res) => {
  const incoming = await FriendRequest.find({ to: req.user.id, status: FRIEND_REQUEST_STATUS.PENDING }).populate('from', 'name avatarUrl');
  const outgoing = await FriendRequest.find({ from: req.user.id, status: FRIEND_REQUEST_STATUS.PENDING }).populate('to', 'name avatarUrl');
  res.json({ incoming, outgoing });
});

export const sendRequest = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!userId) throw new ApiError(400, 'Target user is required');
  if (userId === req.user.id) throw new ApiError(400, 'Cannot friend yourself');
  const target = await User.findById(userId);
  if (!target) throw new ApiError(404, 'User not found');
  if (req.user.friends.includes(target._id)) throw new ApiError(400, 'Already friends');

  const existing = await FriendRequest.findOne({ from: req.user.id, to: userId });
  if (existing && existing.status === FRIEND_REQUEST_STATUS.PENDING) throw new ApiError(400, 'Request already sent');

  const request = existing
    ? Object.assign(existing, { status: FRIEND_REQUEST_STATUS.PENDING })
    : new FriendRequest({ from: req.user.id, to: userId });
  await request.save();

  await pushNotification({
    user: target._id,
    type: NOTIFICATION_TYPES.FRIEND_REQUEST,
    title: 'New connection request',
    body: `${req.user.name} sent you a request`,
    data: { from: req.user.id },
  });

  res.status(201).json({ request });
});

export const acceptRequest = asyncHandler(async (req, res) => {
  const request = await FriendRequest.findById(req.params.id);
  if (!request || request.to.toString() !== req.user.id) throw new ApiError(404, 'Request not found');
  request.status = FRIEND_REQUEST_STATUS.ACCEPTED;
  await request.save();
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { friends: request.from } });
  await User.findByIdAndUpdate(request.from, { $addToSet: { friends: req.user.id } });
  await pushNotification({
    user: request.from,
    type: NOTIFICATION_TYPES.FRIEND_ACCEPTED,
    title: 'Request accepted',
    body: `${req.user.name} accepted your request`,
    data: { userId: req.user.id },
  });
  res.json({ request });
});

export const rejectRequest = asyncHandler(async (req, res) => {
  const request = await FriendRequest.findById(req.params.id);
  if (!request || request.to.toString() !== req.user.id) throw new ApiError(404, 'Request not found');
  request.status = FRIEND_REQUEST_STATUS.REJECTED;
  await request.save();
  res.json({ request });
});

export const cancelRequest = asyncHandler(async (req, res) => {
  const request = await FriendRequest.findById(req.params.id);
  if (!request || request.from.toString() !== req.user.id) throw new ApiError(404, 'Request not found');
  await request.deleteOne();
  res.json({ message: 'Request cancelled' });
});

export const unfriend = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!userId) throw new ApiError(400, 'User ID required');
  await User.findByIdAndUpdate(req.user.id, { $pull: { friends: userId } });
  await User.findByIdAndUpdate(userId, { $pull: { friends: req.user.id } });
  res.json({ message: 'Unfriended' });
});
