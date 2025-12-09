import interestService from '../services/interestService.js';

const sendError = (res, error) => {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || 'Error interno' });
};

export const simulateInterest = async (req, res) => {
  try {
    const result = await interestService.simulate(req.user.id, req.params.accountId, req.body);
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const applyInterest = async (req, res) => {
  try {
    const result = await interestService.apply(req.user.id, req.params.accountId, req.body);
    return res.status(201).json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const historyInterest = async (req, res) => {
  try {
    const result = await interestService.history(req.user.id, req.params.accountId, {
      limit: Number(req.query.limit) || 20
    });
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};
