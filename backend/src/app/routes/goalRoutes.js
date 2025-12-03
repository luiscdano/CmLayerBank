import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import {
  contributeToGoal,
  createGoal,
  listGoals,
  simulatePowerSave,
  togglePowerSave,
  updateGoal
} from '../controllers/goalController.js';
import {
  validateContribute,
  validateCreateGoal,
  validatePowerSaveSimulation,
  validateTogglePowerSave,
  validateUpdateGoal
} from '../validators/goalValidators.js';

const router = Router();

router.use(authenticate);
router.get('/', listGoals);
router.post('/', validateCreateGoal, createGoal);
router.put('/:goalId', validateUpdateGoal, updateGoal);
router.post('/:goalId/contribute', validateContribute, contributeToGoal);
router.post('/:goalId/power-save', validateTogglePowerSave, togglePowerSave);
router.post(
  '/:goalId/power-save/simulate',
  validatePowerSaveSimulation,
  simulatePowerSave
);

export default router;
