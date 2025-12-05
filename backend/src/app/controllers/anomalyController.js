import anomalyService from '../services/anomalyService.js';

export const getAnomalies = async (req, res) => {
  try {
    const data = await anomalyService.detect(req.user.id);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error en anomalías' });
  }
};
