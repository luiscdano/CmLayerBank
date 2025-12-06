import { Router } from 'express';
import rateLimit from '../middleware/rateLimit.js';
import { submitContact } from '../controllers/contactController.js';

const router = Router();
router.post('/', rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }), submitContact);

export default router;
