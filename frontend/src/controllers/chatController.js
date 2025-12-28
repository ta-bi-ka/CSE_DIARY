import Chat from '../models/Chat.js';
import Message from '../models/Message.js';
import User from '../models/User.js';
import { ApiError } from '../utils/api.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pushNotification } from '../utils/notifications.js';
import { NOTIFICATION_TYPES } from '../config/constants.js';

const assertParticipant = (chat, userId) => {
  if (!chat.participants.map((p) => p.toString()).includes(userId)) throw new ApiError(403, 'Not in chat');
};

export const listChats = asyncHandler(async (req, res) => {
  const chats = await Chat.find({ participants: req.user.id })
    .sort({ updatedAt: -1 })
    .populate('participants', 'name avatarUrl');
  res.json({ chats });
});

export const startChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!userId) throw new ApiError(400, 'User ID required');
  if (userId === req.user.id) throw new ApiError(400, 'Cannot start chat with yourself');
  const target = await User.findById(userId);
  if (!target) throw new ApiError(404, 'User not found');
  const isFriend = req.user.friends.map(String).includes(userId);
  if (!isFriend) throw new ApiError(403, 'Chat allowed for friends only');

  let chat = await Chat.findOne({ participants: { $all: [req.user.id, userId], $size: 2 } });
  if (!chat) chat = await Chat.create({ participants: [req.user.id, userId], isFriendOnly: true });
  res.status(201).json({ chat });
});

export const getMessages = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const chat = await Chat.findById(chatId);
  if (!chat) throw new ApiError(404, 'Chat not found');
  assertParticipant(chat, req.user.id);
  const messages = await Message.find({ chat: chatId }).sort({ createdAt: 1 });
  res.json({ messages });
});

export const sendMessage = asyncHandler(async (req, res) => {
  const { chatId } = req.params;
  const { content } = req.body;
  const chat = await Chat.findById(chatId);
  if (!chat) throw new ApiError(404, 'Chat not found');
  assertParticipant(chat, req.user.id);
  const message = await Message.create({ chat: chatId, sender: req.user.id, content });
  chat.lastMessage = content;
  chat.lastMessageAt = message.createdAt;
  await chat.save();

  const recipient = chat.participants.find((p) => p.toString() !== req.user.id);
  await pushNotification({
    user: recipient,
    type: NOTIFICATION_TYPES.MESSAGE,
    title: 'New message',
    body: content || 'Sent a message',
    data: { chatId },
  });

  res.status(201).json({ message });
});
