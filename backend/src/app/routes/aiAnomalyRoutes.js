import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getAnomalies } from '../controllers/anomalyController.js';

const router = Router();
router.use(authenticate);
router.get('/', getAnomalies);

export default router;
