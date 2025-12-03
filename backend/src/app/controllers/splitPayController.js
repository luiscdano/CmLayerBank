import splitPayService from '../services/splitPayService.js';

const handle = async (res, fn, status = 200) => {
  try {
    const result = await fn();
    return res.status(status).json(result);
  } catch (error) {
    const code = error.status || 500;
    return res.status(code).json({ message: error.message || 'Error interno' });
  }
};

export const createGroup = (req, res) =>
  handle(res, () => splitPayService.createGroup(req.user.id, req.body), 201);

export const listGroups = (req, res) =>
  handle(res, () => splitPayService.listGroups(req.user.id));

export const getGroup = (req, res) =>
  handle(res, () => splitPayService.getGroup(req.user.id, req.params.groupId));

export const addMember = (req, res) =>
  handle(res, () => splitPayService.addMember(req.user.id, req.params.groupId, req.body), 201);

export const createExpense = (req, res) =>
  handle(res, () => splitPayService.createExpense(req.user.id, req.params.groupId, req.body), 201);
