import { Router } from 'express';
import { fetchSuggestions, searchServices } from './search.controller.js';

const router = Router();

router.get('/services', searchServices);
router.get('/suggestions', fetchSuggestions);

export default router;
