import { jest } from '@jest/globals';

const log = jest.fn();
const findByIdForUser = jest.fn();
const listAutomations = jest.fn();
const deposit = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/aiInterestRepository.js', () => ({
  __esModule: true,
  default: { log }
}));

jest.unstable_mockModule('../../src/domain/repositories/accountRepository.js', () => ({
  __esModule: true,
  default: { findByIdForUser }
}));

jest.unstable_mockModule('../../src/domain/repositories/savingsAutomationRepository.js', () => ({
  __esModule: true,
  default: { list: listAutomations }
}));

jest.unstable_mockModule('../../src/app/services/transactionService.js', () => ({
  __esModule: true,
  default: { deposit }
}));

let interestService;

beforeEach(async () => {
  jest.resetModules();
  log.mockReset();
  findByIdForUser.mockReset();
  listAutomations.mockReset();
  deposit.mockReset();
  ({ default: interestService } = await import('../../src/app/services/interestService.js'));
});

describe('interestService', () => {
  test('simulate y apply calculan interés dinámico', async () => {
    findByIdForUser.mockResolvedValue({ id: 'acc-1', balance: 10000 });
    listAutomations.mockResolvedValue([{ accountId: 'acc-1', status: 'active' }]);
    deposit.mockResolvedValue({ id: 'tx-1' });

    const simulation = await interestService.simulate('user-1', 'acc-1', {
      hasRecurrentPayments: true,
      hasCardUsage: true
    });
    expect(simulation.annualRate).toBeGreaterThan(0.03);

    const applied = await interestService.apply('user-1', 'acc-1', {
      hasRecurrentPayments: true,
      hasCardUsage: true
    });

    expect(deposit).toHaveBeenCalled();
    expect(log).toHaveBeenCalled();
    expect(applied.ledger.id).toBe('tx-1');
  });
});
