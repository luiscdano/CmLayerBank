import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { initiateKyc, kycStatus, verifyKyc } from '../controllers/kycController.js';
import { validateInitiateKyc, validateVerifyKyc } from '../validators/kycValidators.js';

const router = Router();

router.use(authenticate);
router.post('/initiate', validateInitiateKyc, initiateKyc);
router.post('/verify', validateVerifyKyc, verifyKyc);
router.get('/status', kycStatus);

export default router;
