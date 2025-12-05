import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createBnplFromQr, scanQr } from '../controllers/qrController.js';

const router = Router();
router.use(authenticate);
router.post('/scan', scanQr);
router.post('/create-bnpl', createBnplFromQr);

export default router;
