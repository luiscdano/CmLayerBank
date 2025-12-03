import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { getLayerShield, toggleGhostMode, updateLayerShield } from '../controllers/layerShieldController.js';
import { validateGhostToggle, validateLayerShieldSettings } from '../validators/layerShieldValidators.js';

const router = Router();
router.use(authenticate);
router.get('/', getLayerShield);
router.post('/', validateLayerShieldSettings, updateLayerShield);
router.post('/ghost-mode', validateGhostToggle, toggleGhostMode);

export default router;
