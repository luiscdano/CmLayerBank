import cardService from '../services/cardService.js';

export const issueProtect = async (req, res) => {
  try {
    const { accountId } = req.body;
    if (!accountId) {
      return res.status(400).json({ message: 'accountId requerido' });
    }
    const card = await cardService.issueCard(req.user.id, { accountId, type: 'virtual_protect' });
    return res.status(201).json(card);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error emitiendo Protect' });
  }
};

export const freezeCard = async (req, res) => {
  try {
    const cardId = req.params.cardId;
    const card = await cardService.updateStatus(req.user.id, cardId, 'blocked');
    return res.json(card);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error bloqueando tarjeta' });
  }
};

export const unfreezeCard = async (req, res) => {
  try {
    const cardId = req.params.cardId;
    const card = await cardService.updateStatus(req.user.id, cardId, 'active');
    return res.json(card);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error activando tarjeta' });
  }
};
