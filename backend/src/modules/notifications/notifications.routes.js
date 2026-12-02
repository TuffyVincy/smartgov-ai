import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import {
  broadcastAnnouncementNotification,
  listMyNotifications,
  markAllMyNotificationsRead,
  markOneNotificationRead,
} from './notifications.controller.js';

const router = Router();

router.use(authenticate);

router.get('/', listMyNotifications);
router.patch('/read-all', markAllMyNotificationsRead);
router.patch('/:id/read', markOneNotificationRead);
router.post(
  '/announcements',
  authorizeRoles('admin'),
  broadcastAnnouncementNotification
);

export default router;
