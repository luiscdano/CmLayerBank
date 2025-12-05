import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getInsights } from '../controllers/aiInsightsController.js';

const router = Router();
router.use(authenticate);
router.get('/', getInsights);

export default router;
