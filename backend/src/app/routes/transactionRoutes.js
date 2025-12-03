import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  deposit,
  listTransactions,
  reverseTransaction,
  transfer,
  withdraw
} from '../controllers/transactionController.js';
import {
  validate,
  validateDeposit,
  validateReversal,
  validateTransactionList,
  validateWithdraw,
  transferSchema
} from '../validators/transactionValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', validateTransactionList, listTransactions);
router.post('/deposit', validateDeposit, deposit);
router.post('/withdraw', validateWithdraw, withdraw);
// transferencias entre cuentas del mismo usuario
router.post('/transfer', validate(transferSchema), transfer);
router.post('/reverse', validateReversal, reverseTransaction);

export default router;
