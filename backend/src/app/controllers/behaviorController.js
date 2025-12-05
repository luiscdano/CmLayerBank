import behaviorService from '../services/behaviorService.js';

export const getBehaviorFlags = async (req, res) => {
  try {
    const data = await behaviorService.getFlags(req.user.id);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error en behavior flags' });
  }
};
