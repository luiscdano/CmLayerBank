import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  createChildAccount,
  listChildAccounts,
  updateChildRules,
  recordMovement
} from '../controllers/kidsController.js';
import { createChildGoal, listChildGoals } from '../controllers/kidsGoalsController.js';

const router = Router();
router.use(authenticate);

router.post('/accounts', createChildAccount);
router.get('/accounts', listChildAccounts);
router.patch('/accounts/:childId/rules', updateChildRules);
router.post('/accounts/:childId/movements', recordMovement);
router.post('/accounts/:childId/goals', createChildGoal);
router.get('/accounts/:childId/goals', listChildGoals);

export default router;
