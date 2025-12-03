import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getDashboardAI, regenerateDashboardAI } from '../controllers/dashboardAiController.js';

const router = Router();
router.use(authenticate);
router.get('/', getDashboardAI);
router.post('/', regenerateDashboardAI);

export default router;
