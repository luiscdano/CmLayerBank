import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  createRule,
  listRules,
  runRule,
  toggleRule
} from '../controllers/autoSavingsController.js';
import {
  validateCreateAutomation,
  validateToggleAutomation
} from '../validators/autoSavingsValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', listRules);
router.post('/', validateCreateAutomation, createRule);
router.post('/:automationId/toggle', validateToggleAutomation, toggleRule);
router.post('/:automationId/run', runRule);

export default router;
