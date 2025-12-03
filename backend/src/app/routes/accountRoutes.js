import { Router } from 'express';
import {
  createAccount,
  createSubaccount,
  createTransaction,
  getAccount,
  listAccounts,
  listSubaccounts,
  listTransactions
} from '../controllers/accountController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  validateCreateAccount,
  validateCreateSubaccount,
  validateTransaction
} from '../validators/accountValidators.js';

const router = Router();

router.use(authenticate);
router.post('/', validateCreateAccount, createAccount);
router.get('/', listAccounts);
router.get('/:accountId', getAccount);
router.post('/:accountId/subaccounts', validateCreateSubaccount, createSubaccount);
router.get('/:accountId/subaccounts', listSubaccounts);
router.post('/:accountId/transactions', validateTransaction, createTransaction);
router.get('/:accountId/transactions', listTransactions);

export default router;
