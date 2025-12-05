import { jest } from '@jest/globals';

const listByUser = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/transactionRepository.js', () => ({
  __esModule: true,
  default: { listByUser }
}));

let financialAnalysisService;

beforeEach(async () => {
  jest.resetModules();
  listByUser.mockReset();
  ({ default: financialAnalysisService } = await import('../../src/app/services/financialAnalysisService.js'));
});

describe('financialAnalysisService', () => {
  test('genera snapshot con categorías y alertas', async () => {
    const now = new Date();
    listByUser.mockResolvedValue([
      { type: 'deposit', amount: 1000, createdAt: now },
      { type: 'withdraw', amount: 700, createdAt: now, metadata: { category: 'food' } },
      { type: 'withdraw', amount: 500, createdAt: now, metadata: { category: 'tech' } }
    ]);

    const snapshot = await financialAnalysisService.getSnapshot('user-1');
    expect(snapshot.summary.income).toBe(1000);
    expect(snapshot.summary.expenses).toBe(1200);
    const names = snapshot.categories.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['tech', 'food']));
    expect(snapshot.alerts.length).toBeGreaterThan(0);
  });
});
