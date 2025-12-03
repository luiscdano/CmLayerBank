import cardService from '../services/cardService.js';

const sendError = (res, error) => {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || 'Error interno' });
};

export const issueCard = async (req, res) => {
  try {
    const card = await cardService.issueCard(req.user.id, req.body);
    return res.status(201).json(card);
  } catch (error) {
    return sendError(res, error);
  }
};

export const listCards = async (req, res) => {
  try {
    const cards = await cardService.list(req.user.id);
    return res.json(cards);
  } catch (error) {
    return sendError(res, error);
  }
};

export const updateCardStatus = async (req, res) => {
  try {
    const updated = await cardService.updateStatus(req.user.id, req.params.cardId, req.body.status);
    return res.json(updated);
  } catch (error) {
    return sendError(res, error);
  }
};
