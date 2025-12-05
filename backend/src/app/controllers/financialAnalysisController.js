import financialAnalysisService from '../services/financialAnalysisService.js';

export const getFinancialSnapshot = async (req, res) => {
  try {
    const snapshot = await financialAnalysisService.getSnapshot(req.user.id);
    return res.json(snapshot);
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'Error en análisis financiero' });
  }
};
