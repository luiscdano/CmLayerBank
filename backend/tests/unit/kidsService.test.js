import { jest } from '@jest/globals';

const upsert = jest.fn();
const findByUser = jest.fn();
const create = jest.fn();
const listByGuardian = jest.fn();
const updateRules = jest.fn();
const adjustBalance = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/guardianRepository.js', () => ({
  __esModule: true,
  default: { upsert, findByUser }
}));

jest.unstable_mockModule('../../src/domain/repositories/childAccountRepository.js', () => ({
  __esModule: true,
  default: { create, listByGuardian, updateRules, adjustBalance }
}));

let kidsService;

beforeEach(async () => {
  jest.resetModules();
  upsert.mockReset();
  findByUser.mockReset();
  create.mockReset();
  listByGuardian.mockReset();
  updateRules.mockReset();
  adjustBalance.mockReset();
  ({ default: kidsService } = await import('../../src/app/services/kidsService.js'));
});

describe('kidsService', () => {
  test('crea cuenta Kids asociada a tutor', async () => {
    upsert.mockResolvedValue({ id: 'g1', userId: 'u1' });
    create.mockResolvedValue({ id: 'c1', guardianId: 'g1', childName: 'Kid' });

    const result = await kidsService.createChildAccount('u1', { childName: 'Kid' });
    expect(result.guardian.id).toBe('g1');
    expect(result.child.id).toBe('c1');
    expect(create).toHaveBeenCalled();
  });

  test('rechaza movimiento que excede límite', async () => {
    findByUser.mockResolvedValue({ id: 'g1', userId: 'u1' });
    listByGuardian.mockResolvedValue([
      { id: 'c1', guardianId: 'g1', balance: 100, spendingRules: { maxAmount: 50 } }
    ]);
    await expect(
      kidsService.recordMovement('u1', 'c1', { amount: 60 })
    ).rejects.toThrow('Excede el límite configurado');
  });

  test('debita movimiento válido', async () => {
    findByUser.mockResolvedValue({ id: 'g1', userId: 'u1' });
    listByGuardian.mockResolvedValue([
      { id: 'c1', guardianId: 'g1', balance: 100, spendingRules: { maxAmount: 80 } }
    ]);
    adjustBalance.mockResolvedValue({ id: 'c1', balance: 20, spendingRules: { maxAmount: 80 } });

    const result = await kidsService.recordMovement('u1', 'c1', { amount: 80, category: 'food' });
    expect(result.account.balance).toBe(20);
  });
});
