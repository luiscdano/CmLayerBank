import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { listDeals } from '../controllers/dealsController.js';

const router = Router();
router.use(authenticate);
router.get('/', listDeals);

export default router;
