import layerShieldRepository from '../../domain/repositories/layerShieldRepository.js';
import mfaCodeRepository from '../../domain/repositories/mfaCodeRepository.js';
import deviceRepository from '../../domain/repositories/deviceRepository.js';
import trustedDeviceRepository from '../../domain/repositories/trustedDeviceRepository.js';
import crypto from 'node:crypto';

class LayerShieldService {
  async getSettings(userId) {
    let settings = await layerShieldRepository.getSettings(userId);
    if (!settings) {
      settings = await layerShieldRepository.upsertSettings(userId, {
        ghostMode: false,
        hiddenAccounts: [],
        privacyRules: {},
        dynamicLocks: {},
        biometricsPlaceholder: false
      });
    }
    const events = await layerShieldRepository.listEvents(userId);
    const securityProfile = this.extractSecurityProfile(settings);
    return { settings, events, securityProfile };
  }

  async updateSettings(userId, payload) {
    const current = (await layerShieldRepository.getSettings(userId)) || {
      ghostMode: false,
      hiddenAccounts: [],
      privacyRules: {},
      dynamicLocks: {},
      biometricsPlaceholder: false
    };

    const mergedLocks = this.mergeSecurityProfile(current.dynamicLocks, payload.securityProfile);

    const settings = await layerShieldRepository.upsertSettings(userId, {
      ghostMode: payload.ghostMode ?? current.ghostMode,
      hiddenAccounts: payload.hiddenAccounts ?? current.hiddenAccounts,
      privacyRules: payload.privacyRules ?? current.privacyRules,
      dynamicLocks: payload.dynamicLocks ?? mergedLocks,
      biometricsPlaceholder:
        payload.biometricsPlaceholder ?? current.biometricsPlaceholder
    });
    await layerShieldRepository.logEvent(userId, 'settings_updated', payload);
    return { settings, securityProfile: this.extractSecurityProfile(settings) };
  }

  async triggerGhostMode(userId, enabled) {
    const settings = await layerShieldRepository.upsertSettings(userId, {
      ghostMode: enabled,
      hiddenAccounts: [],
      privacyRules: {},
      dynamicLocks: this.mergeSecurityProfile({}, {})
    });
    await layerShieldRepository.logEvent(userId, enabled ? 'ghost_enabled' : 'ghost_disabled');
    return settings;
  }

  async generateMfaCode(userId) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await mfaCodeRepository.createCode(userId, code, expiresAt);
    await layerShieldRepository.logEvent(userId, 'mfa_code_generated', { codePreview: code.slice(0, 2), expiresAt });
    return { code, expiresIn: 300 };
  }

  async verifyMfaCode(userId, code) {
    if (!/^\d{6}$/.test(code || '')) {
      const error = new Error('Código MFA inválido');
      error.status = 400;
      throw error;
    }
    const latest = await mfaCodeRepository.getLatestValid(userId);
    if (!latest) {
      const error = new Error('Código expirado o inexistente');
      error.status = 400;
      throw error;
    }
    const valid = await mfaCodeRepository.verifyCode(latest.id, code);
    if (!valid) {
      const error = new Error('Código incorrecto');
      error.status = 400;
      throw error;
    }
    await mfaCodeRepository.consume(latest.id);
    await layerShieldRepository.logEvent(userId, 'mfa_verified', { codePreview: code.slice(0, 2) });
    return { verified: true };
  }

  async bindDevice(userId, deviceName) {
    const device = await deviceRepository.create({ userId, deviceFingerprint: null, name: deviceName });
    await trustedDeviceRepository.add({ userId, deviceId: device.id });
    await layerShieldRepository.logEvent(userId, 'device_bound', { deviceId: device.id, deviceName });
    return { deviceId: device.id, deviceName, trusted: true };
  }

  async logEvent(userId, type, metadata = {}) {
    return layerShieldRepository.logEvent(userId, type, metadata);
  }

  extractSecurityProfile(settings) {
    const locks = settings?.dynamicLocks || {};
    const securityProfile = locks.securityProfile || {};
    return {
      mfaEnabled: Boolean(securityProfile.mfaEnabled),
      deviceBinding: Boolean(securityProfile.deviceBinding),
      trustedDevices: securityProfile.trustedDevices || [],
      spendLimits: {
        perTransaction: securityProfile.spendLimits?.perTransaction ?? 0,
        daily: securityProfile.spendLimits?.daily ?? 0
      }
    };
  }

  mergeSecurityProfile(existingLocks = {}, requestedProfile = {}) {
    const baseProfile = existingLocks.securityProfile || {};
    return {
      ...existingLocks,
      securityProfile: {
        mfaEnabled: requestedProfile?.mfaEnabled ?? baseProfile.mfaEnabled ?? false,
        deviceBinding: requestedProfile?.deviceBinding ?? baseProfile.deviceBinding ?? false,
        trustedDevices: requestedProfile?.trustedDevices ?? baseProfile.trustedDevices ?? [],
        spendLimits: {
          perTransaction:
            requestedProfile?.spendLimits?.perTransaction ??
            baseProfile?.spendLimits?.perTransaction ??
            0,
          daily: requestedProfile?.spendLimits?.daily ?? baseProfile?.spendLimits?.daily ?? 0
        }
      }
    };
  }
}

const layerShieldService = new LayerShieldService();
export default layerShieldService;
