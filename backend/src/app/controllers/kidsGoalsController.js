import kidsService from '../services/kidsService.js';

const sendError = (res, error) =>
  res.status(error.status || 500).json({ message: error.message || 'Error en metas Kids' });

export const createChildGoal = async (req, res) => {
  try {
    const goal = await kidsService.createChildGoal(req.user.id, req.params.childId, req.body);
    return res.status(201).json(goal);
  } catch (error) {
    return sendError(res, error);
  }
};

export const listChildGoals = async (req, res) => {
  try {
    const goals = await kidsService.listChildGoals(req.user.id, req.params.childId);
    return res.json({ items: goals });
  } catch (error) {
    return sendError(res, error);
  }
};
