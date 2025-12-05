import { scanQr, createBnplFromQr } from '../../src/app/controllers/qrController.js';
import qrService from '../../src/app/services/qrService.js';
import bnplMerchantRepository from '../../src/domain/repositories/bnplMerchantRepository.js';
import qrTransactionRepository from '../../src/domain/repositories/qrTransactionRepository.js';
import { registerUser } from '../helpers/auth.js';

const mockRes = () => {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.body = data;
      return this;
    }
  };
  return res;
};

const buildPayload = async () => {
  const merchants = await bnplMerchantRepository.list();
  const merchant = merchants[0];
  const base = {
    merchantId: merchant.id,
    amount: 2000,
    currency: 'DOP',
    description: 'Compra QR controller',
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString()
  };
  const checksum = qrService.computeChecksum({ ...base, checksum: '' });
  return { merchant, payload: { ...base, checksum } };
};

describe('qrController', () => {
  it('escanea y crea BNPL desde QR y registra historial', async () => {
    const { user } = await registerUser();
    const { payload, merchant } = await buildPayload();

    const reqScan = { body: payload, user };
    const resScan = mockRes();
    await scanQr(reqScan, resScan);

    expect(resScan.body.valid).toBe(true);
    expect(resScan.body.merchant.id).toBe(merchant.id);

    const reqCreate = { body: payload, user };
    const resCreate = mockRes();
    await createBnplFromQr(reqCreate, resCreate);

    expect(resCreate.statusCode).toBe(201);
    expect(resCreate.body.order.metadata.source).toBe('qr');

    const history = await qrTransactionRepository.listByUser(user.id);
    expect(history).toHaveLength(2);
    expect(history[0].metadata.orderId).toBeDefined();
  });
});
