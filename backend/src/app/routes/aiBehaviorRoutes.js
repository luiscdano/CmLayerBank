import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getBehaviorFlags } from '../controllers/behaviorController.js';

const router = Router();
router.use(authenticate);
router.get('/', getBehaviorFlags);

export default router;
