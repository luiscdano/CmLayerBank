import { Router } from 'express';
import rateLimit from '../middleware/rateLimit.js';
import { contactController } from '../controllers/contactController.js';

const router = Router();
router.post('/', rateLimit({ windowMs: 10 * 60 * 1000, max: 20 }), contactController);

export default router;
