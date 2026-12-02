import { Router } from 'express';
import { announcementsStore } from '../../config/dataStore.js';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import { AppError } from '../../middleware/errorMiddleware.js';

const router = Router();

router.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { announcements: announcementsStore },
  });
});

router.post('/', authenticate, authorizeRoles('admin'), (req, res, next) => {
  const title = String(req.body.title || '').trim();
  const summary = String(req.body.summary || '').trim();
  const category = req.body.category || 'Updates';

  if (title.length < 3 || summary.length < 5) {
    return next(new AppError('Title and summary are required.', 400));
  }

  const badgeMap = {
    Deadlines: { badge: 'Deadline', tone: 'warning' },
    'New Schemes': { badge: 'New', tone: 'success' },
    Updates: { badge: 'Update', tone: 'info' },
  };
  const meta = badgeMap[category] || badgeMap.Updates;

  const created = {
    id: `ann-${Date.now()}`,
    category,
    badge: meta.badge,
    tone: meta.tone,
    date: new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    title,
    summary,
  };

  announcementsStore.unshift(created);
  return res.status(201).json({
    success: true,
    data: { announcement: created },
  });
});

router.delete('/:id', authenticate, authorizeRoles('admin'), (req, res, next) => {
  const idx = announcementsStore.findIndex((a) => a.id === req.params.id);
  if (idx === -1) {
    return next(new AppError('Announcement not found.', 404));
  }
  announcementsStore.splice(idx, 1);
  return res.status(200).json({ success: true, message: 'Announcement deleted.' });
});

export default router;
