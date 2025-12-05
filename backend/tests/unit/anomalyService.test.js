import { jest } from '@jest/globals';

const listByUserTransactions = jest.fn();
const listByUserBnpl = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/transactionRepository.js', () => ({
  __esModule: true,
  default: { listByUser: listByUserTransactions }
}));

jest.unstable_mockModule('../../src/domain/repositories/bnplOrderRepository.js', () => ({
  __esModule: true,
  default: { listByUser: listByUserBnpl }
}));

let anomalyService;

beforeEach(async () => {
  jest.resetModules();
  listByUserTransactions.mockReset();
  listByUserBnpl.mockReset();
  ({ default: anomalyService } = await import('../../src/app/services/anomalyService.js'));
});

describe('anomalyService', () => {
  test('detecta outlier y repetidas', async () => {
    const now = Date.now();
    listByUserTransactions.mockResolvedValue([
      { id: 't1', type: 'purchase', amount: 50, createdAt: new Date(now - 1000 * 60 * 60).toISOString() },
      { id: 't2', type: 'purchase', amount: 60, createdAt: new Date(now - 1000 * 60 * 55).toISOString() },
      { id: 't3', type: 'purchase', amount: 70, createdAt: new Date(now - 1000 * 60 * 10).toISOString() },
      { id: 't4', type: 'purchase', amount: 1000, createdAt: new Date(now - 1000 * 60 * 5).toISOString() },
      { id: 't5', type: 'purchase', amount: 1000, createdAt: new Date(now - 1000 * 60 * 4).toISOString() }
    ]);
    listByUserBnpl.mockResolvedValue([]);

    const result = await anomalyService.detect('user-1');
    const keys = result.anomalies.map((a) => a.key);
    expect(keys).toContain('amount_outlier');
    expect(keys).toContain('repeated_amount');
  });

  test('detecta spike en BNPL', async () => {
    const now = Date.now();
    listByUserTransactions.mockResolvedValue([]);
    listByUserBnpl.mockResolvedValue([
      { createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString() },
      { createdAt: new Date(now - 6 * 24 * 60 * 60 * 1000).toISOString() },
      { createdAt: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString() }
    ]);

    const result = await anomalyService.detect('user-2');
    expect(result.anomalies.some((a) => a.key === 'bnpl_spike')).toBe(true);
  });
});
