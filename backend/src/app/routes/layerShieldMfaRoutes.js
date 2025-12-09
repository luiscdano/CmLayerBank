import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { bindDevice, requestMfa, trustCurrentFingerprint, verifyMfa } from '../controllers/layerShieldMfaController.js';

const router = Router();
router.use(authenticate);
router.post('/request', requestMfa);
router.post('/verify', verifyMfa);
router.post('/bind-device', bindDevice);
router.post('/trust-current', trustCurrentFingerprint);

export default router;
