import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { listDeals, createDeal } from '../controllers/dealsController.js';

const router = Router();
router.use(authenticate);
router.get('/', listDeals);
router.post('/', createDeal);

export default router;
