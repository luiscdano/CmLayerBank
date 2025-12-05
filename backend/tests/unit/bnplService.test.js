import bnplService from '../../src/app/services/bnplService.js';
import bnplMerchantRepository from '../../src/domain/repositories/bnplMerchantRepository.js';
import { registerUser } from '../helpers/auth.js';

const sampleQrPayload = (merchant) => ({
  merchantId: merchant.id,
  amount: 900,
  description: 'Compra QR',
  currency: 'DOP',
  expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  checksum: 'noop'
});

const createQrData = (merchant) => JSON.stringify(sampleQrPayload(merchant));

describe('bnplService', () => {
  it('crea orden manual Pay in 3 por defecto', async () => {
    const { user } = await registerUser();
    const merchants = await bnplMerchantRepository.list();
    const merchant = merchants[0];

    const order = await bnplService.createOrder(user.id, {
      merchantId: merchant.id,
      amount: 1200,
      description: 'Compra prueba'
    });

    expect(order.amount).toBe(1200);
    expect(order.installments).toHaveLength(3);
    expect(order.metadata.source).toBe('manual');
  });

  it('rechaza números de cuotas distintos de 3 o 4', async () => {
    const { user } = await registerUser();
    await expect(
      bnplService.createOrder(user.id, { amount: 500, installments: 2 })
    ).rejects.toThrow('Solo se permite Pay in 3 o Pay in 4');
  });

  it('crea orden desde QR y marca metadata', async () => {
    const { user } = await registerUser();
    const merchants = await bnplMerchantRepository.list();
    const merchant = merchants[0];

    const order = await bnplService.createOrder(user.id, {
      qrData: createQrData(merchant),
      installments: 4
    });

    expect(order.metadata.source).toBe('qr');
    expect(order.installments).toHaveLength(4);
  });
});
