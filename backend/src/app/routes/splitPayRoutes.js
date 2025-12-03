import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  addMember,
  createExpense,
  createGroup,
  getGroup,
  listGroups
} from '../controllers/splitPayController.js';
import {
  validateAddMember,
  validateCreateGroup,
  validateExpense
} from '../validators/splitPayValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', listGroups);
router.post('/', validateCreateGroup, createGroup);
router.get('/:groupId', getGroup);
router.post('/:groupId/members', validateAddMember, addMember);
router.post('/:groupId/expenses', validateExpense, createExpense);

export default router;
