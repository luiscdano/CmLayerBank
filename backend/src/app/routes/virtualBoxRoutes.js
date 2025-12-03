import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  addBoxMember,
  approveBoxTransaction,
  createBox,
  getBox,
  listBoxes,
  proposeBoxTransaction
} from '../controllers/virtualBoxController.js';
import {
  validateAddBoxMember,
  validateBoxApproval,
  validateBoxTransaction,
  validateCreateBox
} from '../validators/virtualBoxValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', listBoxes);
router.post('/', validateCreateBox, createBox);
router.get('/:boxId', getBox);
router.post('/:boxId/members', validateAddBoxMember, addBoxMember);
router.post('/:boxId/transactions', validateBoxTransaction, proposeBoxTransaction);
router.post('/:boxId/transactions/:transactionId/approve', validateBoxApproval, approveBoxTransaction);

export default router;
