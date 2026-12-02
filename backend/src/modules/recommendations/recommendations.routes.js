import { Router } from 'express';
import { validateBody } from '../../middleware/validateMiddleware.js';
import { getSchemeRecommendations } from './recommendations.controller.js';
import { validateRecommendationInput } from './recommendations.validation.js';

const router = Router();

router.post(
  '/schemes',
  validateBody(validateRecommendationInput),
  getSchemeRecommendations
);

export default router;
