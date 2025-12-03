import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../../infrastructure/config/config.js';
import userRepository from '../../domain/repositories/userRepository.js';
import refreshTokenRepository from '../../domain/repositories/refreshTokenRepository.js';

const sanitizeUser = (user) => {
  const { passwordHash, ...rest } = user;
  return rest;
};

const signToken = (payload, expiresIn) =>
  jwt.sign(payload, config.security.jwtSecret, { expiresIn });

const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

const REFRESH_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 días

class AuthService {
  async register({ name, email, password }) {
    const existing = await userRepository.findByEmail(email);

    if (existing) {
      const error = new Error('El correo ya está registrado');
      error.status = 409;
      throw error;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await userRepository.create({ name, email, passwordHash });

    await refreshTokenRepository.deleteByUserId(user.id);
    const tokens = await this.generateAndPersistTokens(user.id);

    return { user: sanitizeUser(user), tokens };
  }

  async login({ email, password }) {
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

    await refreshTokenRepository.deleteByUserId(user.id);
    const tokens = await this.generateAndPersistTokens(user.id);

    return { user: sanitizeUser(user), tokens };
  }

  async refreshSession(refreshToken) {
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

      const user = await userRepository.findById(payload.sub);

      if (!user) {
        await refreshTokenRepository.deleteByTokenHash(tokenHash);
        const error = new Error('Usuario no encontrado');
        error.status = 404;
        throw error;
      }

      await refreshTokenRepository.deleteByTokenHash(tokenHash);
      const tokens = await this.generateAndPersistTokens(user.id);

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
      accessToken: signToken({ sub: userId, type: 'access' }, '15m'),
      refreshToken: signToken({ sub: userId, type: 'refresh' }, '7d')
    };
  }

  async generateAndPersistTokens(userId) {
    const tokens = this.generateTokens(userId);
    const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);
    await refreshTokenRepository.store({
      tokenHash: hashToken(tokens.refreshToken),
      userId,
      expiresAt
    });
    return tokens;
  }
}

const authService = new AuthService();
export default authService;
