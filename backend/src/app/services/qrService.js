import crypto from 'node:crypto';
import bnplMerchantRepository from '../../domain/repositories/bnplMerchantRepository.js';

const QR_SECRET = process.env.QR_SECRET || 'qr-secret';

const requiredFields = ['merchantId', 'amount', 'currency', 'description', 'expiresAt', 'checksum'];

class QrService {
  validateFields(payload) {
    const missing = requiredFields.filter((f) => payload[f] === undefined || payload[f] === null);
    if (missing.length) {
      const error = new Error(`Faltan campos en el QR: ${missing.join(', ')}`);
      error.status = 400;
      throw error;
    }
  }

  computeChecksum(payload) {
    const base = `${payload.merchantId}:${payload.amount}:${payload.currency}:${payload.description}:${payload.expiresAt}:${QR_SECRET}`;
    return crypto.createHash('sha256').update(base).digest('hex');
  }

  async validate(payload) {
    this.validateFields(payload);

    const expiresAt = new Date(payload.expiresAt);
    if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= Date.now()) {
      const error = new Error('QR expirado o fecha inválida');
      error.status = 400;
      throw error;
    }

    const merchant = await bnplMerchantRepository.findById(payload.merchantId);
    if (!merchant) {
      const error = new Error('Comercio no encontrado para QR');
      error.status = 404;
      throw error;
    }

    const checksum = this.computeChecksum(payload);
    if (checksum !== payload.checksum) {
      const error = new Error('Checksum QR inválido');
      error.status = 400;
      throw error;
    }

    if (Number(payload.amount) <= 0) {
      const error = new Error('Monto inválido en QR');
      error.status = 400;
      throw error;
    }

    return {
      valid: true,
      merchant,
      amount: Number(payload.amount),
      currency: payload.currency,
      description: payload.description,
      expiresAt: payload.expiresAt
    };
  }
}

const qrService = new QrService();
export default qrService;
