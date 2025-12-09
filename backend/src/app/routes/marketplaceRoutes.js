import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createProduct, listProducts } from '../controllers/marketplaceController.js';

const router = Router();
router.use(authenticate);
router.get('/products', listProducts);
router.post('/products', createProduct);

export default router;
