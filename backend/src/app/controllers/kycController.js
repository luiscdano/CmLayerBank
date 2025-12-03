import kycService from '../services/kycService.js';

const sendError = (res, error) => {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || 'Error interno' });
};

export const initiateKyc = async (req, res) => {
  try {
    const result = await kycService.initiate(req.user.id, req.body);
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const verifyKyc = async (req, res) => {
  try {
    const record = await kycService.verify(req.user.id, req.body);
    return res.json(record);
  } catch (error) {
    return sendError(res, error);
  }
};

export const kycStatus = async (req, res) => {
  try {
    const record = await kycService.status(req.user.id);
    return res.json(record);
  } catch (error) {
    return sendError(res, error);
  }
};
