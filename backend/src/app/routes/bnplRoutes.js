import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createOrder, listMerchants, listOrders } from '../controllers/bnplController.js';
import { validateBnplCreate } from '../validators/bnplValidators.js';

const router = Router();

router.use(authenticate);
router.get('/merchants', listMerchants);
router.get('/orders', listOrders);
router.post('/orders', validateBnplCreate, createOrder);

export default router;
