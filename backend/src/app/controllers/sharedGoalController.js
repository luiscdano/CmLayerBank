import sharedGoalService from '../services/sharedGoalService.js';

const handle = async (res, fn, status = 200) => {
  try {
    const result = await fn();
    return res.status(status).json(result);
  } catch (error) {
    const code = error.status || 500;
    return res.status(code).json({ message: error.message || 'Error interno' });
  }
};

export const createSharedGoal = (req, res) =>
  handle(res, () => sharedGoalService.createGoal(req.user.id, req.body), 201);

export const listSharedGoals = (req, res) =>
  handle(res, () => sharedGoalService.listGoals(req.user.id));

export const getSharedGoal = (req, res) =>
  handle(res, () => sharedGoalService.getGoal(req.user.id, req.params.goalId));

export const inviteMember = (req, res) =>
  handle(res, () => sharedGoalService.inviteMember(req.user.id, req.params.goalId, req.body), 201);

export const contributeSharedGoal = (req, res) =>
  handle(res, () => sharedGoalService.contribute(req.user.id, req.params.goalId, req.body), 201);

export const postSharedMessage = (req, res) =>
  handle(res, () => sharedGoalService.postMessage(req.user.id, req.params.goalId, req.body), 201);

export const configureSharedAutosave = (req, res) =>
  handle(res, () => sharedGoalService.configureAutosave(req.user.id, req.params.goalId, req.body));

export const configureSharedPowerSave = (req, res) =>
  handle(res, () => sharedGoalService.configurePowerSave(req.user.id, req.params.goalId, req.body));
