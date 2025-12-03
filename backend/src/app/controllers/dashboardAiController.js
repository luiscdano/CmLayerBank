import dashboardAiService from '../services/dashboardAiService.js';

export const getDashboardAI = async (req, res) => {
  try {
    const snapshot = await dashboardAiService.getLatest(req.user.id);
    return res.json(snapshot);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};

export const regenerateDashboardAI = async (req, res) => {
  try {
    const snapshot = await dashboardAiService.generate(req.user.id);
    return res.json(snapshot);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};
