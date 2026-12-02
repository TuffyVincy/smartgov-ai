import { Router } from 'express';
import { authenticate } from '../../middleware/authMiddleware.js';
import { validateBody } from '../../middleware/validateMiddleware.js';
import {
  forgotPassword,
  getCurrentUser,
  login,
  registerCitizen,
} from './auth.controller.js';
import {
  validateForgotPassword,
  validateLogin,
  validateRegister,
} from './auth.validation.js';

const router = Router();

router.post('/register', validateBody(validateRegister), registerCitizen);
router.post('/login', validateBody(validateLogin), login);
router.post('/forgot-password', validateBody(validateForgotPassword), forgotPassword);
router.get('/me', authenticate, getCurrentUser);

export default router;
