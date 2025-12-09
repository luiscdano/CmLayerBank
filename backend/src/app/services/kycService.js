import kycRepository from '../../domain/repositories/kycRepository.js';
import redisClient from '../../infrastructure/redis/client.js';

const OTP_TTL_SECONDS = 10 * 60; // 10 minutos
const OTP_MAX_ATTEMPTS = Number(process.env.KYC_MAX_ATTEMPTS || 3);
const OTP_BLOCK_SECONDS = Number(process.env.KYC_BLOCK_SECONDS || 10 * 60);

class KycService {
  otpKey(userId) {
    return `kyc:otp:${userId}`;
  }

  blockedKey(userId) {
    return `kyc:block:${userId}`;
  }

  generateOtp() {
    return String(Math.floor(100000 + Math.random() * 900000));
  }

  async initiate(userId, payload) {
    const blocked = await redisClient.get(this.blockedKey(userId));
    if (blocked) {
      const error = new Error('Intentos excedidos, intenta más tarde');
      error.status = 429;
      throw error;
    }
    const record = await kycRepository.create({
      userId,
      fullName: payload.fullName,
      documentType: payload.documentType,
      documentNumber: payload.documentNumber,
      selfieUrl: payload.selfieUrl
    });

    const otp = this.generateOtp();
    await redisClient.set(this.otpKey(userId), otp, OTP_TTL_SECONDS);

    const response = {
      message: 'OTP enviado para verificar identidad',
      record: this.serialize(record)
    };

    if (process.env.NODE_ENV === 'test') {
      response.debugOtp = otp;
    }

    return response;
  }

  async status(userId) {
    const record = await kycRepository.findLatestForUser(userId);
    if (!record) {
      const error = new Error('No hay proceso KYC iniciado');
      error.status = 404;
      throw error;
    }
    return this.serialize(record);
  }

  async verify(userId, payload) {
    const record = await kycRepository.findLatestForUser(userId);
    if (!record) {
      const error = new Error('No hay proceso KYC iniciado');
      error.status = 404;
      throw error;
    }

    if (record.status === 'approved') {
      return this.serialize(record);
    }

    const storedOtp = await redisClient.get(this.otpKey(userId));
    if (!storedOtp) {
      await kycRepository.incrementAttempts(record.id);
      await redisClient.set(this.blockedKey(userId), '1', OTP_BLOCK_SECONDS);
      const error = new Error('OTP expirado o no encontrado');
      error.status = 400;
      throw error;
    }

    if (storedOtp !== payload.otp) {
      await kycRepository.incrementAttempts(record.id);
      if ((record.attemptCount || 0) + 1 >= OTP_MAX_ATTEMPTS) {
        await redisClient.set(this.blockedKey(userId), '1', OTP_BLOCK_SECONDS);
      }
      const error = new Error('OTP inválido');
      error.status = 400;
      throw error;
    }

    await redisClient.del(this.otpKey(userId));
    const updated = await kycRepository.updateStatus(record.id, 'approved');
    return this.serialize(updated);
  }

  serialize(record) {
    return {
      id: record.id,
      userId: record.userId,
      fullName: record.fullName,
      documentType: record.documentType,
      documentNumber: record.documentNumber,
      selfieUrl: record.selfieUrl,
      status: record.status,
      attemptCount: record.attemptCount,
      lastAttempt: record.lastAttempt,
      verifiedAt: record.verifiedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt
    };
  }
}

const kycService = new KycService();
export default kycService;
