import kidsService from '../services/kidsService.js';

export const createChildAccount = async (req, res) => {
  try {
    const data = await kidsService.createChildAccount(req.user.id, req.body);
    return res.status(201).json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error creando cuenta Kids' });
  }
};

export const listChildAccounts = async (req, res) => {
  try {
    const data = await kidsService.listChildAccounts(req.user.id);
    return res.json(data);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error listando cuentas Kids' });
  }
};

export const updateChildRules = async (req, res) => {
  try {
    const { childId } = req.params;
    const updated = await kidsService.updateRules(req.user.id, childId, req.body);
    return res.json(updated);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error actualizando reglas' });
  }
};

export const recordMovement = async (req, res) => {
  try {
    const { childId } = req.params;
    const result = await kidsService.recordMovement(req.user.id, childId, req.body);
    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error registrando movimiento' });
  }
};
