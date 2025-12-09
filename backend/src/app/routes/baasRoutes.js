import { Router } from 'express';
import { authenticateApiKey } from '../middleware/apiKeyMiddleware.js';
import { checkout, listOrders } from '../controllers/baasController.js';
import { validateCheckout } from '../validators/baasValidators.js';

const router = Router();
router.use(authenticateApiKey);
router.post('/checkout', validateCheckout, checkout);
router.get('/orders', listOrders);

export default router;
