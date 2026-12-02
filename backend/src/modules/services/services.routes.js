import { Router } from 'express';
import { servicesStore } from '../../config/dataStore.js';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import { AppError } from '../../middleware/errorMiddleware.js';

const router = Router();

router.get('/', (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const items = includeInactive
    ? servicesStore
    : servicesStore.filter((s) => s.isActive !== false);

  res.status(200).json({
    success: true,
    data: { count: items.length, services: items },
  });
});

router.get('/:id', (req, res, next) => {
  const service = servicesStore.find((s) => s.id === req.params.id);
  if (!service) {
    return next(new AppError('Government service not found.', 404));
  }
  return res.status(200).json({
    success: true,
    data: { service },
  });
});

router.post('/', authenticate, authorizeRoles('admin'), (req, res, next) => {
  const title = String(req.body.title || '').trim();
  const shortDescription = String(req.body.shortDescription || '').trim();
  if (title.length < 3 || shortDescription.length < 5) {
    return next(new AppError('Service title and description are required.', 400));
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const created = {
    id: `${slug}-${Date.now().toString().slice(-3)}`,
    title,
    category: req.body.category || 'Certificates',
    department: req.body.department || 'Revenue Department',
    sla: req.body.sla || '5 Working Days',
    fee: req.body.fee || 'Free',
    shortDescription,
    eligibility: ['Resident citizen meeting department criteria.'],
    requiredDocuments: Array.isArray(req.body.requiredDocuments)
      ? req.body.requiredDocuments
      : String(req.body.requiredDocuments || 'Identity Proof')
          .split(',')
          .map((d) => d.trim())
          .filter(Boolean),
    instructions: [
      'Complete service details accurately.',
      'Upload required supporting proofs.',
      'Track status on Citizen Dashboard.',
    ],
    formFields: [
      {
        name: 'applicantNote',
        label: 'Request Summary',
        type: 'text',
        required: true,
        placeholder: 'Provide request details',
      },
    ],
    url: `/services/${slug}`,
    isActive: true,
  };

  servicesStore.unshift(created);
  return res.status(201).json({
    success: true,
    data: { service: created },
  });
});

router.patch(
  '/:id/toggle',
  authenticate,
  authorizeRoles('admin'),
  (req, res, next) => {
    const service = servicesStore.find((s) => s.id === req.params.id);
    if (!service) {
      return next(new AppError('Service not found.', 404));
    }
    service.isActive = service.isActive === false;
    return res.status(200).json({
      success: true,
      data: { service },
    });
  }
);

export default router;
