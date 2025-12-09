import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { applyInterest, historyInterest, simulateInterest } from '../controllers/interestController.js';
import {
  validateInterestApply,
  validateInterestSimulation
} from '../validators/interestValidators.js';

const router = Router();

router.use(authenticate);
router.post('/:accountId/simulate', validateInterestSimulation, simulateInterest);
router.post('/:accountId/apply', validateInterestApply, applyInterest);
router.get('/:accountId/history', historyInterest);

export default router;
