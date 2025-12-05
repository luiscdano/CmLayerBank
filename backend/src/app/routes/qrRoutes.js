import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createBnplFromQr, listHistory, scanQr } from '../controllers/qrController.js';

const router = Router();
router.use(authenticate);
router.post('/scan', scanQr);
router.post('/create-bnpl', createBnplFromQr);
router.get('/history', listHistory);

export default router;
