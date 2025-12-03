import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getCreditScore, refreshCreditScore } from '../controllers/creditScoreController.js';
import { validateCreditScoreRefresh } from '../validators/creditScoreValidators.js';

const router = Router();
router.use(authenticate);
router.get('/score', getCreditScore);
router.post('/score', validateCreditScoreRefresh, refreshCreditScore);

export default router;
