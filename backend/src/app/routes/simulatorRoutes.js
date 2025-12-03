import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  simulateInvestments,
  simulateLoan,
  simulateSavings
} from '../controllers/simulatorController.js';
import {
  validateInvestmentSimulation,
  validateLoanSimulation,
  validateSavingSimulation
} from '../validators/simulatorValidators.js';

const router = Router();
router.use(authenticate);
router.post('/loan', validateLoanSimulation, simulateLoan);
router.post('/saving', validateSavingSimulation, simulateSavings);
router.post('/investment', validateInvestmentSimulation, simulateInvestments);

export default router;
