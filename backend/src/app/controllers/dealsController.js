import dealsService from '../services/dealsService.js';

export const listDeals = async (_req, res) => {
  try {
    const items = await dealsService.list();
    return res.json({ items });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error cargando deals' });
  }
};

