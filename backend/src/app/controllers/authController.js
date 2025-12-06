import authService from '../services/authService.js';

const sendError = (res, error) => {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || 'Error interno' });
};

export const register = async (req, res) => {
  try {
    const signupAllowed = process.env.ALLOW_SIGNUP === 'true' || process.env.NODE_ENV === 'test';
    if (!signupAllowed) {
      return res.status(403).json({ message: 'Registro deshabilitado' });
    }
    const result = await authService.register(req.body);
    return res.status(201).json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const login = async (req, res) => {
  try {
    const result = await authService.login(req.body);
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const refresh = async (req, res) => {
  try {
    const result = await authService.refreshSession(req.body.refreshToken);
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const me = (req, res) => {
  return res.json({ user: req.user });
};
