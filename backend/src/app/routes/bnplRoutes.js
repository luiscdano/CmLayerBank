import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  createOrder,
  listMerchants,
  listOrders,
  payInstallment,
  createMerchant,
  updateMerchant,
  deleteMerchant
} from '../controllers/bnplController.js';
import { validateBnplCreate, validateBnplPayment, validateMerchant } from '../validators/bnplValidators.js';

const router = Router();

router.use(authenticate);
router.get('/merchants', listMerchants);
router.post('/merchants', validateMerchant, createMerchant);
router.put('/merchants/:id', validateMerchant, updateMerchant);
router.delete('/merchants/:id', deleteMerchant);
router.get('/orders', listOrders);
router.post('/orders', validateBnplCreate, createOrder);
router.post('/payments', validateBnplPayment, payInstallment);

export default router;
