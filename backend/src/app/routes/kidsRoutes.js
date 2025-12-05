import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  createChildAccount,
  listChildAccounts,
  updateChildRules,
  recordMovement
} from '../controllers/kidsController.js';

const router = Router();
router.use(authenticate);

router.post('/accounts', createChildAccount);
router.get('/accounts', listChildAccounts);
router.patch('/accounts/:childId/rules', updateChildRules);
router.post('/accounts/:childId/movements', recordMovement);

export default router;
