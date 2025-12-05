import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getAiRate } from '../controllers/aiRateController.js';

const router = Router();
router.use(authenticate);
router.get('/', getAiRate);

export default router;
