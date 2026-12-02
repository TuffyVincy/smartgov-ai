import { Router } from 'express';
import { schemesStore } from '../../config/dataStore.js';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import { AppError } from '../../middleware/errorMiddleware.js';

const router = Router();

router.get('/', (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const items = includeInactive
    ? schemesStore
    : schemesStore.filter((s) => s.isActive !== false);

  res.status(200).json({
    success: true,
    data: { count: items.length, schemes: items },
  });
});

router.get('/:id', (req, res, next) => {
  const scheme = schemesStore.find((s) => s.id === req.params.id);
  if (!scheme) {
    return next(new AppError('Government scheme not found.', 404));
  }
  return res.status(200).json({
    success: true,
    data: { scheme },
  });
});

router.post('/', authenticate, authorizeRoles('admin'), (req, res, next) => {
  const title = String(req.body.title || '').trim();
  const summary = String(req.body.summary || '').trim();
  if (title.length < 3 || summary.length < 5) {
    return next(new AppError('Scheme title and summary are required.', 400));
  }

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const created = {
    id: `${slug}-${Date.now().toString().slice(-3)}`,
    title,
    category: req.body.category || 'Social Welfare',
    ministry: req.body.ministry || 'Government of India',
    benefit: req.body.benefit || 'Direct Benefit Support',
    audience: req.body.audience || 'Eligible Citizens',
    officialUrl: req.body.officialUrl || 'https://www.myscheme.gov.in',
    summary,
    eligibilityCriteria: [
      req.body.eligibilitySummary || 'Subject to official department criteria.',
    ],
    benefitsList: [req.body.benefit || 'Direct Benefit Support'],
    requiredDocuments: ['Aadhaar / Identity Proof', 'Income / Category Proof'],
    applicationInstructions: ['Verify eligibility and apply through official desk.'],
    relatedIds: [],
    url: `/schemes/${slug}`,
    isActive: true,
    rules: {
      minAge: 18,
      maxAge: 100,
      maxIncome: 500000,
      requiresStudent: false,
      occupations: ['all'],
      targetLocations: ['all'],
      categories: ['all'],
      genders: ['all'],
    },
  };

  schemesStore.unshift(created);
  return res.status(201).json({
    success: true,
    data: { scheme: created },
  });
});

router.patch(
  '/:id/toggle',
  authenticate,
  authorizeRoles('admin'),
  (req, res, next) => {
    const scheme = schemesStore.find((s) => s.id === req.params.id);
    if (!scheme) {
      return next(new AppError('Scheme not found.', 404));
    }
    scheme.isActive = scheme.isActive === false;
    return res.status(200).json({
      success: true,
      data: { scheme },
    });
  }
);

export default router;
