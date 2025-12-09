import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createOrder, listMerchants, listOrders, payInstallment } from '../controllers/bnplController.js';
import { validateBnplCreate, validateBnplPayment } from '../validators/bnplValidators.js';

const router = Router();

router.use(authenticate);
router.get('/merchants', listMerchants);
router.get('/orders', listOrders);
router.post('/orders', validateBnplCreate, createOrder);
router.post('/payments', validateBnplPayment, payInstallment);

export default router;
