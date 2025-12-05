import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { evaluateFraud } from '../controllers/fraudGuardController.js';

const router = Router();
router.use(authenticate);
router.get('/', evaluateFraud);

export default router;
