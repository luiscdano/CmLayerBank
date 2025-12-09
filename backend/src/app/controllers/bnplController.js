import bnplService from '../services/bnplService.js';

export const listMerchants = async (_req, res) => {
  try {
    const merchants = await bnplService.listMerchants();
    return res.json(merchants);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error cargando marketplace' });
  }
};

export const listOrders = async (req, res) => {
  try {
    const orders = await bnplService.listOrders(req.user.id);
    return res.json(orders);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error cargando BNPL' });
  }
};

export const createOrder = async (req, res) => {
  try {
    const order = await bnplService.createOrder(req.user.id, {
      ...req.body,
      deviceFingerprint: req.deviceFingerprint
    });
    return res.status(201).json(order);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error creando BNPL' });
  }
};

export const payInstallment = async (req, res) => {
  try {
    const data = await bnplService.payInstallment(req.user.id, {
      ...req.body,
      deviceFingerprint: req.deviceFingerprint
    });
    return res.status(201).json(data);
  } catch (error) {
    return res
      .status(error.status || 500)
      .json({ message: error.message || 'Error pagando cuota BNPL' });
  }
};
