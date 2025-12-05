import { jest } from '@jest/globals';

const getScore = jest.fn();
const getFlags = jest.fn();
const detect = jest.fn();
const logEvent = jest.fn();
const logRiskEvent = jest.fn();

jest.unstable_mockModule('../../src/app/services/creditScoreService.js', () => ({
  __esModule: true,
  default: { getScore }
}));

jest.unstable_mockModule('../../src/app/services/behaviorService.js', () => ({
  __esModule: true,
  default: { getFlags }
}));

jest.unstable_mockModule('../../src/app/services/anomalyService.js', () => ({
  __esModule: true,
  default: { detect }
}));

jest.unstable_mockModule('../../src/app/services/layerShieldService.js', () => ({
  __esModule: true,
  default: { logEvent }
}));

jest.unstable_mockModule('../../src/domain/repositories/riskEventRepository.js', () => ({
  __esModule: true,
  default: { log: logRiskEvent }
}));

let fraudGuardService;

beforeEach(async () => {
  jest.resetModules();
  getScore.mockReset();
  getFlags.mockReset();
  detect.mockReset();
  logEvent.mockReset();
  logRiskEvent.mockReset();
  ({ default: fraudGuardService } = await import('../../src/app/services/fraudGuardService.js'));
});

describe('fraudGuardService', () => {
  test('riesgo alto si score bajo y anomalía', async () => {
    getScore.mockResolvedValue({ score: { score: 520, segment: 'Alto' } });
    getFlags.mockResolvedValue({ flags: [{ key: 'bnpl_high_dependence', level: 'warn' }] });
    detect.mockResolvedValue({ anomalies: [{ key: 'amount_outlier', level: 'alert' }] });

    const result = await fraudGuardService.evaluate('user-1', { type: 'bnpl', amount: 12000, timestamp: new Date().toISOString() });
    expect(result.risk).toBe('HIGH');
    expect(logEvent).toHaveBeenCalled();
    expect(logRiskEvent).toHaveBeenCalled();
  });

  test('riesgo medio con flags warn pero sin alertas', async () => {
    getScore.mockResolvedValue({ score: { score: 700, segment: 'Bajo' } });
    getFlags.mockResolvedValue({ flags: [{ key: 'spending_concentrated', level: 'warn' }] });
    detect.mockResolvedValue({ anomalies: [] });

    const result = await fraudGuardService.evaluate('user-2', { type: 'qr', amount: 500, recentAttempts: 0 });
    expect(result.risk).toBe('MEDIUM');
  });
});
