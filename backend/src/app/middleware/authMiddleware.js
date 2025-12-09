import jwt from 'jsonwebtoken';
import config from '../../infrastructure/config/config.js';
import authService from '../services/authService.js';

export const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.substring(7) : null;
  req.deviceId = req.get('x-device-id') || null;
  req.deviceFingerprint = req.get('x-device-fingerprint') || null;

  if (!token) {
    return res.status(401).json({ message: 'Token requerido' });
  }

  try {
    const payload = jwt.verify(token, config.security.jwtSecret);

    if (payload.type !== 'access') {
      return res.status(401).json({ message: 'Token inválido' });
    }

    const user = await authService.getProfile(payload.sub);

    req.user = user;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido o expirado' });
  }
};
