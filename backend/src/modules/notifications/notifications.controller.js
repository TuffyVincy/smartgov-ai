import {
  createNotificationRecord,
  notificationsStore,
  usersStore,
} from '../../config/dataStore.js';
import { AppError } from '../../middleware/errorMiddleware.js';

export function listMyNotifications(req, res) {
  const unreadOnly = req.query.unreadOnly === 'true';
  const type = req.query.type;

  const userNotifications = notificationsStore.filter((n) => {
    if (n.userId !== req.user.id) return false;
    if (unreadOnly && n.isRead) return false;
    if (type && type !== 'All' && n.type !== type) return false;
    return true;
  });

  const unreadCount = notificationsStore.filter(
    (n) => n.userId === req.user.id && !n.isRead
  ).length;

  return res.status(200).json({
    success: true,
    data: {
      unreadCount,
      notifications: userNotifications,
    },
  });
}

export function markOneNotificationRead(req, res, next) {
  const notification = notificationsStore.find((n) => n.id === req.params.id);
  if (!notification) {
    return next(new AppError('Notification not found.', 404));
  }
  if (notification.userId !== req.user.id) {
    return next(
      new AppError('Forbidden: Cannot modify another user notification.', 403)
    );
  }

  notification.isRead = true;
  return res.status(200).json({
    success: true,
    data: { notification },
  });
}

export function markAllMyNotificationsRead(req, res) {
  let updated = 0;
  notificationsStore.forEach((n) => {
    if (n.userId === req.user.id && !n.isRead) {
      n.isRead = true;
      updated += 1;
    }
  });

  return res.status(200).json({
    success: true,
    message: `${updated} notification(s) marked as read.`,
  });
}

export function broadcastAnnouncementNotification(req, res, next) {
  const title = String(req.body.title || '').trim();
  const message = String(req.body.message || '').trim();
  if (title.length < 3 || message.length < 5) {
    return next(
      new AppError('Announcement title and message are required.', 400)
    );
  }

  const created = usersStore
    .filter((u) => u.isActive)
    .map((u) =>
      createNotificationRecord({
        userId: u.id,
        title: `Announcement: ${title}`,
        message,
        type: 'Announcement',
        relatedRoute: '/',
      })
    );

  return res.status(201).json({
    success: true,
    message: `Broadcast delivered to ${created.length} active user(s).`,
  });
}
