import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  configureSharedAutosave,
  configureSharedPowerSave,
  contributeSharedGoal,
  createSharedGoal,
  getSharedGoal,
  inviteMember,
  listSharedGoals,
  postSharedMessage
} from '../controllers/sharedGoalController.js';
import {
  validateAutosave,
  validateContribution,
  validateCreateSharedGoal,
  validateInviteMember,
  validateSharedMessage,
  validateSharedPowerSave
} from '../validators/sharedGoalValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', listSharedGoals);
router.post('/', validateCreateSharedGoal, createSharedGoal);
router.get('/:goalId', getSharedGoal);
router.post('/:goalId/members', validateInviteMember, inviteMember);
router.post('/:goalId/contributions', validateContribution, contributeSharedGoal);
router.post('/:goalId/messages', validateSharedMessage, postSharedMessage);
router.post('/:goalId/autosave', validateAutosave, configureSharedAutosave);
router.post('/:goalId/power-save', validateSharedPowerSave, configureSharedPowerSave);

export default router;
