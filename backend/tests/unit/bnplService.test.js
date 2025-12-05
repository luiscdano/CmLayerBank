import { jest } from '@jest/globals';

const listMerchants = jest.fn();
const findById = jest.fn();
const createOrderRepo = jest.fn();
const createInstallments = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/bnplMerchantRepository.js', () => ({
  __esModule: true,
  default: { list: listMerchants, findById }
}));

jest.unstable_mockModule('../../src/domain/repositories/bnplOrderRepository.js', () => ({
  __esModule: true,
  default: { createOrder: createOrderRepo, createInstallments, listByUser: jest.fn() }
}));

let bnplService;

const merchant = { id: '11111111-1111-1111-1111-111111111111', name: 'La Sirena', category: 'retail' };
const userId = '00000000-0000-0000-0000-000000000001';

beforeEach(async () => {
  jest.resetModules();
  listMerchants.mockReset();
  findById.mockReset();
  createOrderRepo.mockReset();
  createInstallments.mockReset();

  listMerchants.mockResolvedValue([merchant]);
  findById.mockResolvedValue(merchant);
  createOrderRepo.mockImplementation((payload) => ({
    id: 'order-1',
    userId,
    merchantId: payload.merchantId,
    amount: payload.amount,
    installments: payload.installments,
    description: payload.description,
    metadata: payload.metadata
  }));
  createInstallments.mockImplementation((_orderId, schedule = []) =>
    schedule.map((item) => ({
      id: `i${item.number}`,
      ...item
    }))
  );

  ({ default: bnplService } = await import('../../src/app/services/bnplService.js'));
});

describe('bnplService', () => {
  it('crea orden manual Pay in 3 por defecto', async () => {
    const order = await bnplService.createOrder(userId, {
      merchantId: merchant.id,
      amount: 1200,
      description: 'Compra prueba'
    });

    expect(createOrderRepo).toHaveBeenCalled();
    expect(order.amount).toBe(1200);
    expect(order.installments).toHaveLength(3);
    expect(order.metadata.source).toBe('manual');
  });

  it('rechaza números de cuotas distintos de 3 o 4', async () => {
    await expect(
      bnplService.createOrder(userId, { amount: 500, installments: 2 })
    ).rejects.toThrow('Solo se permite Pay in 3 o Pay in 4');
  });

  it('crea orden desde QR y marca metadata', async () => {
    const qrData = JSON.stringify({ merchantId: merchant.id, amount: 900, description: 'QR test' });
    const order = await bnplService.createOrder(userId, {
      qrData,
      installments: 4
    });

    expect(order.metadata.source).toBe('qr');
    expect(order.installments).toHaveLength(4);
  });
});
