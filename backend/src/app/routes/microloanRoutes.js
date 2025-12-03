import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  disburseMicroloan,
  evaluateMicroloan,
  listMicroloans,
  repayMicroloan,
  requestMicroloan
} from '../controllers/microloanController.js';
import {
  validateMicroloanDisburse,
  validateMicroloanRepay,
  validateMicroloanRequest
} from '../validators/microloanValidators.js';

const router = Router();
router.use(authenticate);
router.get('/', listMicroloans);
router.post('/', validateMicroloanRequest, requestMicroloan);
router.post('/:loanId/evaluate', evaluateMicroloan);
router.post('/:loanId/disburse', validateMicroloanDisburse, disburseMicroloan);
router.post('/payments/:paymentId', validateMicroloanRepay, repayMicroloan);

export default router;
