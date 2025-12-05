import { jest } from '@jest/globals';

const listMerchants = jest.fn();
const findById = jest.fn();

jest.unstable_mockModule('../../src/domain/repositories/bnplMerchantRepository.js', () => ({
  __esModule: true,
  default: { list: listMerchants, findById }
}));

let qrService;

const merchant = { id: '11111111-1111-1111-1111-111111111111', name: 'La Sirena' };

const buildPayload = () => {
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

beforeEach(async () => {
  jest.resetModules();
  listMerchants.mockReset();
  findById.mockReset();
  listMerchants.mockResolvedValue([merchant]);
  findById.mockResolvedValue(merchant);
  ({ default: qrService } = await import('../../src/app/services/qrService.js'));
});

describe('qrService.validate', () => {
  it('valida payload correcto', async () => {
    const { merchant: m, payload } = buildPayload();
    const result = await qrService.validate(payload);
    expect(result.valid).toBe(true);
    expect(result.merchant.id).toBe(m.id);
    expect(result.amount).toBe(1500);
  });

  it('falla con checksum incorrecto', async () => {
    const { payload } = buildPayload();
    await expect(
      qrService.validate({ ...payload, checksum: 'bad-checksum' })
    ).rejects.toThrow('Checksum QR inválido');
  });
});
