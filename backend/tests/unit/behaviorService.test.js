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

let behaviorService;

beforeEach(async () => {
  jest.resetModules();
  listByUserTransactions.mockReset();
  listByUserBnpl.mockReset();
  ({ default: behaviorService } = await import('../../src/app/services/behaviorService.js'));
});

describe('behaviorService', () => {
  test('detecta concentración de gasto y dependencia BNPL', async () => {
    const now = Date.now();
    listByUserTransactions.mockResolvedValue([
      { type: 'purchase', amount: 1000, createdAt: new Date(now).toISOString(), metadata: { category: 'comida' } },
      { type: 'purchase', amount: 900, createdAt: new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString(), metadata: { category: 'comida' } },
      { type: 'purchase', amount: 300, createdAt: new Date(now).toISOString(), metadata: { category: 'tech' } }
    ]);
    listByUserBnpl.mockResolvedValue([
      { amount: 1000, createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString() }
    ]);

    const result = await behaviorService.getFlags('user-1');
    const keys = result.flags.map((f) => f.key);
    expect(keys).toContain('spending_concentrated');
    expect(keys).toContain('bnpl_high_dependence');
  });

  test('bandera de gasto creciente', async () => {
    const now = Date.now();
    // prev 30d: 100
    // last 30d: 150
    listByUserTransactions.mockResolvedValue([
      { type: 'purchase', amount: 100, createdAt: new Date(now - 40 * 24 * 60 * 60 * 1000).toISOString(), metadata: { category: 'otros' } },
      { type: 'purchase', amount: 150, createdAt: new Date(now - 5 * 24 * 60 * 60 * 1000).toISOString(), metadata: { category: 'otros' } }
    ]);
    listByUserBnpl.mockResolvedValue([]);

    const result = await behaviorService.getFlags('user-2');
    expect(result.flags.some((f) => f.key === 'spending_increasing')).toBe(true);
  });
});
