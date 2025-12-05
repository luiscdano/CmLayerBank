import { jest } from '@jest/globals';

const validate = jest.fn();
const computeChecksum = jest.fn();
const createOrder = jest.fn();
const logTx = jest.fn();
const listHistory = jest.fn();
const getScore = jest.fn();
const findAllByUser = jest.fn();
const simulate = jest.fn();

jest.unstable_mockModule('../../src/app/services/qrService.js', () => ({
  __esModule: true,
  default: { validate, computeChecksum }
}));

jest.unstable_mockModule('../../src/app/services/bnplService.js', () => ({
  __esModule: true,
  default: { createOrder }
}));

jest.unstable_mockModule('../../src/app/services/creditScoreService.js', () => ({
  __esModule: true,
  default: { getScore }
}));

jest.unstable_mockModule('../../src/domain/repositories/accountRepository.js', () => ({
  __esModule: true,
  default: { findAllByUser }
}));

jest.unstable_mockModule('../../src/app/services/interestService.js', () => ({
  __esModule: true,
  default: { simulate }
}));

jest.unstable_mockModule('../../src/domain/repositories/qrTransactionRepository.js', () => ({
  __esModule: true,
  default: { log: logTx, listByUser: listHistory }
}));

let scanQr;
let createBnplFromQr;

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

beforeEach(async () => {
  jest.resetModules();
  validate.mockReset();
  computeChecksum.mockReset();
  createOrder.mockReset();
  logTx.mockReset();
  listHistory.mockReset();
  getScore.mockReset();
  findAllByUser.mockReset();
  simulate.mockReset();

  validate.mockResolvedValue({
    valid: true,
    merchant: { id: 'm1', name: 'Test' },
    amount: 200,
    currency: 'DOP',
    description: 'Compra',
    expiresAt: new Date().toISOString()
  });
  computeChecksum.mockReturnValue('hash');
  createOrder.mockResolvedValue({ id: 'o1', metadata: { source: 'qr' }, installments: [] });
  getScore.mockResolvedValue({ score: { score: 700, segment: 'Bajo' } });
  findAllByUser.mockResolvedValue([{ id: 'acc1', balance: 1000 }]);
  simulate.mockResolvedValue({ annualRate: 0.04 });
  listHistory.mockResolvedValue([]);

  ({ scanQr, createBnplFromQr } = await import('../../src/app/controllers/qrController.js'));
});

describe('qrController', () => {
  it('escanea y crea BNPL desde QR y registra historial', async () => {
    const user = { id: 'u1' };
    const payload = { checksum: 'hash' };

    const resScan = mockRes();
    await scanQr({ body: payload, user }, resScan);
    expect(resScan.body.valid).toBe(true);

    const resCreate = mockRes();
    await createBnplFromQr({ body: payload, user }, resCreate);
    expect(resCreate.statusCode).toBe(201);
    expect(resCreate.body.order.metadata.source).toBe('qr');

    expect(logTx).toHaveBeenCalledTimes(2);
  });
});
