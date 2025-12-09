import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../infrastructure/config/config.js';
import userRepository from '../../domain/repositories/userRepository.js';
import refreshTokenRepository from '../../domain/repositories/refreshTokenRepository.js';
import deviceRepository from '../../domain/repositories/deviceRepository.js';
import trustedDeviceRepository from '../../domain/repositories/trustedDeviceRepository.js';
import layerShieldService from './layerShieldService.js';

const sanitizeUser = (user) => {
  const { passwordHash, ...rest } = user;
  return rest;
};

const signToken = (payload, expiresIn) =>
  jwt.sign(payload, config.security.jwtSecret, { expiresIn });

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const REFRESH_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 días
const LOGIN_MFA_REQUIRED = process.env.LOGIN_MFA_REQUIRED === 'true';

class AuthService {
  async register({ name, email, password, deviceId }) {
    const existing = await userRepository.findByEmail(email);

    if (existing) {
      const error = new Error('El correo ya está registrado');
      error.status = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.create({ name, email, passwordHash });

    await refreshTokenRepository.deleteByUserId(user.id);
    const tokens = await this.generateAndPersistTokens(user.id, deviceId);

    return { user: sanitizeUser(user), tokens };
  }

  async login({ email, password, deviceId, deviceFingerprint, userAgent, ip, mfaCode }) {
    const user = await userRepository.findByEmail(email);

    if (!user) {
      const error = new Error('Credenciales inválidas');
      error.status = 401;
      throw error;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);

    if (!isValid) {
      const error = new Error('Credenciales inválidas');
      error.status = 401;
      throw error;
    }

    if (LOGIN_MFA_REQUIRED) {
      if (!mfaCode) {
        const error = new Error('MFA requerido');
        error.status = 401;
        throw error;
      }
      await layerShieldService.verifyMfaCode(user.id, mfaCode);
    }

    await refreshTokenRepository.deleteByUserAndDevice(user.id, deviceId || null);
    await this.registerDevice(user.id, deviceId, deviceFingerprint, userAgent, ip);
    const tokens = await this.generateAndPersistTokens(user.id, deviceId);

    return { user: sanitizeUser(user), tokens };
  }

  async refreshSession(refreshToken, deviceId) {
    if (!refreshToken) {
      const error = new Error('Refresh token requerido');
      error.status = 400;
      throw error;
    }

    try {
      const payload = jwt.verify(refreshToken, config.security.jwtSecret);

      if (payload.type !== 'refresh') {
        const error = new Error('Tipo de token inválido');
        error.status = 401;
        throw error;
      }

      const tokenHash = hashToken(refreshToken);
      const stored = await refreshTokenRepository.findByTokenHash(tokenHash);

      if (!stored) {
        const error = new Error('Refresh token no encontrado');
        error.status = 401;
        throw error;
      }

      if (new Date(stored.expires_at) <= new Date()) {
        await refreshTokenRepository.deleteByTokenHash(tokenHash);
        const error = new Error('Refresh token expirado');
        error.status = 401;
        throw error;
      }

      if (stored.device_id && deviceId && stored.device_id !== deviceId) {
        await refreshTokenRepository.deleteByTokenHash(tokenHash);
        const error = new Error('Dispositivo no coincide para este token');
        error.status = 401;
        throw error;
      }

      const user = await userRepository.findById(payload.sub);

      if (!user) {
        await refreshTokenRepository.deleteByTokenHash(tokenHash);
        const error = new Error('Usuario no encontrado');
        error.status = 404;
        throw error;
      }

      await refreshTokenRepository.deleteByTokenHash(tokenHash);
      await refreshTokenRepository.deleteByUserAndDevice(user.id, deviceId || stored.device_id);
      const tokens = await this.generateAndPersistTokens(user.id, deviceId || stored.device_id);

      return { user: sanitizeUser(user), tokens };
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        error.message = 'Refresh token expirado';
      }
      if (!error.status) {
        error.status = 401;
      }
      throw error;
    }
  }

  async logout(refreshToken, userId, deviceId) {
    if (refreshToken) {
      const tokenHash = hashToken(refreshToken);
      await refreshTokenRepository.deleteByTokenHash(tokenHash);
      return;
    }
    if (userId) {
      await refreshTokenRepository.deleteByUserAndDevice(userId, deviceId || null);
    }
  }

  async getProfile(userId) {
    const user = await userRepository.findById(userId);
    if (!user) {
      const error = new Error('Usuario no encontrado');
      error.status = 404;
      throw error;
    }
    return sanitizeUser(user);
  }

  generateTokens(userId) {
    return {
      accessToken: signToken({ sub: userId, type: 'access' }, '5m'),
      refreshToken: signToken({ sub: userId, type: 'refresh' }, '7d')
    };
  }

  async generateAndPersistTokens(userId, deviceId) {
    const tokens = this.generateTokens(userId);
    const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
    await refreshTokenRepository.store({
      tokenHash: hashToken(tokens.refreshToken),
      userId,
      expiresAt,
      deviceId: deviceId || 'unknown'
    });
    return tokens;
  }

  async registerDevice(userId, deviceId, deviceFingerprint, userAgent, ip) {
    if (!deviceId) return;
    try {
      const fingerprint =
        deviceFingerprint ||
        crypto.createHash('sha256').update(`${deviceId}:${userAgent || ''}:${ip || ''}`).digest('hex');
      const device = await deviceRepository.create({
        userId,
        deviceFingerprint: fingerprint,
        name: userAgent || 'device',
        trustLevel: 'low'
      });
      const autoTrust = process.env.AUTO_TRUST_DEVICES !== 'false';
      if (autoTrust) {
        await trustedDeviceRepository.add({ userId, deviceId: device.id });
      }
      await layerShieldService.logEvent(userId, 'device_registered', {
        deviceId,
        fingerprint,
        userAgent,
        ip
      });
    } catch (error) {
      // no-op si falla registro de device
    }
  }
}

const authService = new AuthService();
export default authService;
