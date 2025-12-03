import layerShieldService from '../services/layerShieldService.js';

export const getLayerShield = async (req, res) => {
  try {
    const data = await layerShieldService.getSettings(req.user.id);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};

export const updateLayerShield = async (req, res) => {
  try {
    const data = await layerShieldService.updateSettings(req.user.id, req.body);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};

export const toggleGhostMode = async (req, res) => {
  try {
    const data = await layerShieldService.triggerGhostMode(req.user.id, req.body.enabled);
    return res.json({ settings: data });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};
