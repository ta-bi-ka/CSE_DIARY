import BatchCommunity from '../models/BatchCommunity.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ROLES } from '../config/constants.js';

const getOrCreate = async (batch) => {
  let community = await BatchCommunity.findOne({ batch });
  if (!community) community = await BatchCommunity.create({ batch });
  return community;
};

export const joinCommunity = asyncHandler(async (req, res) => {
  const batch = req.user.batch;
  if (!batch) throw new ApiError(400, 'Batch not available');
  const community = await getOrCreate(batch);
  await BatchCommunity.findByIdAndUpdate(community._id, { $addToSet: { members: req.user.id } });
  res.json({ message: 'Joined community', batch });
});

export const getCommunity = asyncHandler(async (req, res) => {
  const community = await BatchCommunity.findOne({ batch: req.params.batch }).populate('members', 'name avatarUrl');
  if (!community) throw new ApiError(404, 'Community not found');
  res.json({ community });
});

export const getAnnouncements = asyncHandler(async (req, res) => {
  const community = await BatchCommunity.findOne({ batch: req.params.batch });
  if (!community) throw new ApiError(404, 'Community not found');
  res.json({ announcements: community.announcements });
});

export const postAnnouncement = asyncHandler(async (req, res) => {
  const batch = req.params.batch;
  const { title, content } = req.body;
  if (!title || !content) throw new ApiError(400, 'Title and content required');
  const community = await getOrCreate(batch);
  const memberIds = community.members.map((m) => m.toString());
  const canPost =
    req.user.role === ROLES.ADMIN || req.user.role === ROLES.ALUMNI || memberIds.includes(req.user.id);
  if (!canPost) throw new ApiError(403, 'Not allowed to post announcements');
  community.announcements.push({ title, content, createdBy: req.user.id });
  await community.save();
  res.status(201).json({ announcements: community.announcements });
});
