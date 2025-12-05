import fraudGuardService from '../services/fraudGuardService.js';

export const evaluateFraud = async (req, res) => {
  try {
    const data = await fraudGuardService.evaluate(req.user.id);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error en fraud guard' });
  }
};
