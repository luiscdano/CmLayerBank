import creditScoreService from '../services/creditScoreService.js';

export const getCreditScore = async (req, res) => {
  try {
    const data = await creditScoreService.getScore(req.user.id);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};

export const refreshCreditScore = async (req, res) => {
  try {
    const data = await creditScoreService.refreshScore(req.user.id, req.body);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};
