import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { createBnplFromQr, generateQr, listHistory, scanQr } from '../controllers/qrController.js';

const router = Router();
router.use(authenticate);
router.post('/scan', scanQr);
router.post('/create-bnpl', createBnplFromQr);
router.get('/history', listHistory);
router.post('/generate', generateQr);

export default router;
