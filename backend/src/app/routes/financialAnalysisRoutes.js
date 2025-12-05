import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getFinancialSnapshot } from '../controllers/financialAnalysisController.js';

const router = Router();
router.use(authenticate);
router.get('/snapshot', getFinancialSnapshot);

export default router;
