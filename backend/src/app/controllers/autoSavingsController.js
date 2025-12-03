import autoSavingsService from '../services/autoSavingsService.js';

const sendError = (res, error) => {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || 'Error interno' });
};

export const createRule = async (req, res) => {
  try {
    const rule = await autoSavingsService.createRule(req.user.id, req.body);
    return res.status(201).json(rule);
  } catch (error) {
    return sendError(res, error);
  }
};

export const listRules = async (req, res) => {
  try {
    const rules = await autoSavingsService.list(req.user.id);
    return res.json(rules);
  } catch (error) {
    return sendError(res, error);
  }
};

export const toggleRule = async (req, res) => {
  try {
    const rule = await autoSavingsService.toggle(req.user.id, req.params.automationId, req.body.status);
    return res.json(rule);
  } catch (error) {
    return sendError(res, error);
  }
};

export const runRule = async (req, res) => {
  try {
    const result = await autoSavingsService.run(req.user.id, req.params.automationId);
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};
