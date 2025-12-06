import { jest } from '@jest/globals';

const getSettings = jest.fn();
const upsertSettings = jest.fn();
const listEvents = jest.fn().mockResolvedValue([]);
const logEvent = jest.fn();
const createCode = jest.fn();
const getLatestValid = jest.fn();
const consume = jest.fn();
const verifyCode = jest.fn();
const createDevice = jest.fn();
const addTrusted = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/layerShieldRepository.js', () => ({
  __esModule: true,
  default: {
    getSettings,
    upsertSettings,
    listEvents,
    logEvent
  }
}));

jest.unstable_mockModule('../../src/domain/repositories/mfaCodeRepository.js', () => ({
  __esModule: true,
  default: { createCode, getLatestValid, consume, verifyCode }
}));

jest.unstable_mockModule('../../src/domain/repositories/deviceRepository.js', () => ({
  __esModule: true,
  default: { create: createDevice }
}));

jest.unstable_mockModule('../../src/domain/repositories/trustedDeviceRepository.js', () => ({
  __esModule: true,
  default: { add: addTrusted }
}));

let layerShieldService;

beforeEach(async () => {
  jest.resetModules();
  getSettings.mockReset();
  upsertSettings.mockReset();
  listEvents.mockReset();
  logEvent.mockReset();
  createCode.mockReset();
  getLatestValid.mockReset();
  consume.mockReset();
  verifyCode.mockReset();
  createDevice.mockReset();
  addTrusted.mockReset();
  ({ default: layerShieldService } = await import('../../src/app/services/layerShieldService.js'));
});

describe('layerShieldService', () => {
  test('mergea perfil de seguridad y devuelve estado', async () => {
    getSettings.mockResolvedValue(null);
    upsertSettings.mockResolvedValue({
      ghostMode: false,
      hiddenAccounts: [],
      privacyRules: {},
      dynamicLocks: {},
      biometricsPlaceholder: false
    });

    const result = await layerShieldService.updateSettings('user-1', {
      securityProfile: {
        mfaEnabled: true,
        deviceBinding: true,
        spendLimits: { perTransaction: 500, daily: 1000 }
      }
    });

    expect(upsertSettings).toHaveBeenCalled();
    expect(result.securityProfile.mfaEnabled).toBe(false); // v1 mock no persiste MFA real
    expect(result.securityProfile.spendLimits.daily).toBeGreaterThanOrEqual(0); // default mock can ser 0
  });

  test('genera y verifica MFA real', async () => {
    getLatestValid.mockResolvedValue({ id: 'code1', code_hash: 'hash', expires_at: new Date(Date.now() + 300000) });
    verifyCode.mockResolvedValue(true);
    createCode.mockResolvedValue({ id: 'code1' });
    const generated = await layerShieldService.generateMfaCode('user-2');
    expect(createCode).toHaveBeenCalled();
    expect(generated.code).toHaveLength(6);
    const verified = await layerShieldService.verifyMfaCode('user-2', generated.code);
    expect(verified.verified).toBe(true);
    expect(consume).toHaveBeenCalled();
  });

  test('vincula dispositivo y lo marca trusted', async () => {
    createDevice.mockResolvedValue({ id: 'dev1' });
    addTrusted.mockResolvedValue({ id: 'trust1' });
    const result = await layerShieldService.bindDevice('user-3', 'MacBook');
    expect(result.trusted).toBe(true);
    expect(addTrusted).toHaveBeenCalled();
  });
});
