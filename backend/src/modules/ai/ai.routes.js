import { Router } from 'express';
import { validateBody } from '../../middleware/validateMiddleware.js';
import {
  clearChatHistory,
  getChatHistory,
  postChatMessage,
} from './ai.controller.js';
import { validateChatRequest } from './ai.validation.js';

const router = Router();

router.post('/chat', validateBody(validateChatRequest), postChatMessage);
router.get('/history/:sessionId', getChatHistory);
router.delete('/history/:sessionId', clearChatHistory);

export default router;
