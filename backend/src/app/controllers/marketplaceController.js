import marketplaceService from '../services/marketplaceService.js';

export const listProducts = async (_req, res) => {
  try {
    const items = await marketplaceService.listProducts();
    return res.json(items);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error cargando marketplace' });
  }
};

export const createProduct = async (req, res) => {
  try {
    const item = await marketplaceService.createProduct(req.body);
    return res.status(201).json(item);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error creando producto' });
  }
};

