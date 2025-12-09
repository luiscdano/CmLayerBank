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
    const deviceId = req.get('x-device-id') || req.body.deviceId || 'web';
    const result = await authService.register({ ...req.body, deviceId });
    return res.status(201).json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const login = async (req, res) => {
  try {
    const deviceId = req.get('x-device-id') || req.body.deviceId || 'web';
    const deviceFingerprint = req.get('x-device-fingerprint') || deviceId;
    const userAgent = req.get('user-agent');
    const ip = req.ip;
    const result = await authService.login({
      ...req.body,
      deviceId,
      deviceFingerprint,
      userAgent,
      ip
    });
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const refresh = async (req, res) => {
  try {
    const deviceId = req.get('x-device-id') || req.body.deviceId || null;
    const result = await authService.refreshSession(req.body.refreshToken, deviceId);
    return res.json(result);
  } catch (error) {
    return sendError(res, error);
  }
};

export const me = (req, res) => {
  return res.json({ user: req.user });
};

export const logout = async (req, res) => {
  try {
    const refreshToken = req.body.refreshToken;
    const deviceId = req.get('x-device-id') || req.body.deviceId || null;
    await authService.logout(refreshToken, req.user?.id, deviceId);
    return res.status(204).send();
  } catch (error) {
    return sendError(res, error);
  }
};
