import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../middleware/authMiddleware.js';
import { validateBody } from '../../middleware/validateMiddleware.js';
import {
  changeMyPassword,
  getMyProfile,
  listAllUsers,
  updateMyProfile,
} from './users.controller.js';
import {
  validatePasswordChange,
  validateProfileUpdate,
} from './users.validation.js';

const router = Router();

router.use(authenticate);

router.get('/profile', getMyProfile);
router.patch('/profile', validateBody(validateProfileUpdate), updateMyProfile);
router.patch('/password', validateBody(validatePasswordChange), changeMyPassword);
router.get('/', authorizeRoles('admin'), listAllUsers);

export default router;
