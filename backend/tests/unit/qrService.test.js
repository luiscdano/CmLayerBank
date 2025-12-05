import qrService from '../../src/app/services/qrService.js';
import bnplMerchantRepository from '../../src/domain/repositories/bnplMerchantRepository.js';

const buildPayload = async () => {
  const merchants = await bnplMerchantRepository.list();
  const merchant = merchants[0];
  const base = {
    merchantId: merchant.id,
    amount: 1500,
    currency: 'DOP',
    description: 'Compra desde QR',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
  };
  const checksum = qrService.computeChecksum({ ...base, checksum: '' });
  return { merchant, payload: { ...base, checksum } };
};

describe('qrService.validate', () => {
  it('valida payload correcto', async () => {
    const { merchant, payload } = await buildPayload();
    const result = await qrService.validate(payload);
    expect(result.valid).toBe(true);
    expect(result.merchant.id).toBe(merchant.id);
    expect(result.amount).toBe(1500);
  });

  it('falla con checksum incorrecto', async () => {
    const { payload } = await buildPayload();
    await expect(
      qrService.validate({ ...payload, checksum: 'bad-checksum' })
    ).rejects.toThrow('Checksum QR inválido');
  });
});
