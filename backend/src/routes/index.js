import { Router } from 'express';
import { createRateLimiter } from '../middleware/rateLimitMiddleware.js';
import authRoutes from '../modules/auth/auth.routes.js';
import usersRoutes from '../modules/users/users.routes.js';
import aiRoutes from '../modules/ai/ai.routes.js';
import recommendationsRoutes from '../modules/recommendations/recommendations.routes.js';
import searchRoutes from '../modules/search/search.routes.js';
import notificationsRoutes from '../modules/notifications/notifications.routes.js';
import servicesRoutes from '../modules/services/services.routes.js';
import schemesRoutes from '../modules/schemes/schemes.routes.js';
import applicationsRoutes from '../modules/applications/applications.routes.js';
import appointmentsRoutes from '../modules/appointments/appointments.routes.js';
import announcementsRoutes from '../modules/announcements/announcements.routes.js';

const router = Router();

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 40,
  message: 'Too many authentication attempts. Try again later.',
});

const aiLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  maxRequests: 30,
  message: 'AI assistant rate limit reached. Please wait a minute.',
});

router.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'smartgov-ai-backend',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authLimiter, authRoutes);
router.use('/users', usersRoutes);
router.use('/ai', aiLimiter, aiRoutes);
router.use('/recommendations', recommendationsRoutes);
router.use('/search', searchRoutes);
router.use('/notifications', notificationsRoutes);
router.use('/services', servicesRoutes);
router.use('/schemes', schemesRoutes);
router.use('/applications', applicationsRoutes);
router.use('/appointments', appointmentsRoutes);
router.use('/announcements', announcementsRoutes);

export default router;
