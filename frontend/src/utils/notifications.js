import Notification from '../models/Notification.js';

export const pushNotification = async ({ user, type, title, body, link, data }) => {
  if (!user) return null;
  return Notification.create({ user, type, title, body, link, data });
};
