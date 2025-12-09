import kidsService from '../services/kidsService.js';

export const createChildGoal = async (req, res) => {
  try {
    const result = await kidsService.createChildGoal(req.user.id, req.params.childId, req.body);
    return res.status(201).json(result);
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'Error creando meta Kids' });
  }
};

export const listChildGoals = async (req, res) => {
  try {
    const result = await kidsService.listChildGoals(req.user.id, req.params.childId);
    return res.json(result);
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'Error listando metas Kids' });
  }
};

