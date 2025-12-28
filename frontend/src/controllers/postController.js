import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Reaction from '../models/Reaction.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ROLES } from '../config/constants.js';
import { pushNotification } from '../utils/notifications.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';

export const getFeed = asyncHandler(async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const skip = (page - 1) * limit;
  const { batch, friendsOnly } = req.query;

  const query = {};
  if (batch) query.batch = batch;
  if (friendsOnly === 'true') query.author = { $in: req.user.friends };

  const posts = await Post.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('author', 'name avatarUrl role batch');
  res.json({ posts, page, limit });
});

export const getPost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'name avatarUrl role batch');
  if (!post) throw new ApiError(404, 'Post not found');
  res.json({ post });
});

export const createPost = asyncHandler(async (req, res) => {
  const { content, visibility = 'friends' } = req.body;
  if (!content) throw new ApiError(400, 'Content required');
  const mediaUrls = req.files?.map((f) => `/uploads/${f.filename}`) || [];
  const post = await Post.create({
    author: req.user.id,
    content,
    visibility,
    mediaUrls,
    batch: req.user.batch,
  });
  res.status(201).json({ post });
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const canEdit = post.author.toString() === req.user.id || req.user.role === ROLES.ADMIN;
  if (!canEdit) throw new ApiError(403, 'Forbidden');
  const { content, visibility } = req.body;
  if (content !== undefined) post.content = content;
  if (visibility) post.visibility = visibility;
  await post.save();
  res.json({ post });
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const canDelete = post.author.toString() === req.user.id || req.user.role === ROLES.ADMIN;
  if (!canDelete) throw new ApiError(403, 'Forbidden');
  await Comment.deleteMany({ post: post._id });
  await Reaction.deleteMany({ post: post._id });
  await post.deleteOne();
  res.json({ message: 'Deleted' });
});

export const reactToPost = asyncHandler(async (req, res) => {
  const { type = 'like' } = req.body;
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const existing = await Reaction.findOne({ post: post._id, user: req.user.id });
  if (existing) {
    existing.type = type;
    await existing.save();
  } else {
    await Reaction.create({ post: post._id, user: req.user.id, type });
    post.reactionCount += 1;
    await post.save();
  }
  if (post.author.toString() !== req.user.id) {
    await pushNotification({
      user: post.author,
      type: NOTIFICATION_TYPES.REACTION,
      title: 'New reaction',
      body: `${req.user.name} reacted to your post`,
      data: { postId: post._id },
    });
  }
  res.json({ message: 'Reaction saved' });
});

export const addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content) throw new ApiError(400, 'Content required');
  const post = await Post.findById(req.params.id);
  if (!post) throw new ApiError(404, 'Post not found');
  const comment = await Comment.create({ post: post._id, author: req.user.id, content });
  post.commentCount += 1;
  await post.save();
  if (post.author.toString() !== req.user.id) {
    await pushNotification({
      user: post.author,
      type: NOTIFICATION_TYPES.COMMENT,
      title: 'New comment',
      body: `${req.user.name} commented on your post`,
      data: { postId: post._id },
    });
  }
  res.status(201).json({ comment });
});
