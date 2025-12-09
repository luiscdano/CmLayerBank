import baasService from '../services/baasService.js';

export const checkout = async (req, res) => {
  try {
    const apiKey = req.apiKey;
    const order = await baasService.checkout(apiKey, req.body);
    return res.status(201).json(order);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error en checkout' });
  }
};

export const listOrders = async (req, res) => {
  try {
    const apiKey = req.apiKey;
    const items = await baasService.listOrders(apiKey);
    return res.json({ items });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error listando órdenes' });
  }
};
