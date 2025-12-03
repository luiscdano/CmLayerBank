import goalService from '../services/goalService.js';

const handle = async (res, fn, status = 200) => {
  try {
    const result = await fn();
    return res.status(status).json(result);
  } catch (error) {
    const code = error.status || 500;
    return res.status(code).json({ message: error.message || 'Error interno' });
  }
};

export const createGoal = (req, res) =>
  handle(
    res,
    () => goalService.createGoal(req.user.id, req.body),
    201
  );

export const listGoals = (req, res) => handle(res, () => goalService.listGoals(req.user.id));

export const updateGoal = (req, res) =>
  handle(res, () => goalService.updateGoal(req.user.id, req.params.goalId, req.body));

export const contributeToGoal = (req, res) =>
  handle(res, () => goalService.contribute(req.user.id, req.params.goalId, req.body));

export const togglePowerSave = (req, res) =>
  handle(res, () => goalService.togglePowerSave(req.user.id, req.params.goalId, req.body));

export const simulatePowerSave = (req, res) =>
  handle(res, () => goalService.simulatePowerSave(req.user.id, req.params.goalId, req.body));
