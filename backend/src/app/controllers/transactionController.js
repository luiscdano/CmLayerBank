import transactionService from '../services/transactionService.js';

const handle = async (res, fn) => {
  try {
    const result = await fn();
    const status = result?.status || 200;
    const data = result?.data ?? result;
    return res.status(status).json(data);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message || 'Error interno' });
  }
};

export const listTransactions = (req, res) =>
  handle(res, () => transactionService.list(req.user.id, req.query));

export const deposit = (req, res) =>
  handle(res, async () => {
    const result = await transactionService.deposit(req.user.id, {
      ...req.body,
      deviceFingerprint: req.deviceFingerprint
    });
    return { status: 201, data: result };
  });

export const withdraw = (req, res) =>
  handle(res, async () => {
    const result = await transactionService.withdraw(req.user.id, {
      ...req.body,
      deviceFingerprint: req.deviceFingerprint
    });
    return { status: 201, data: result };
  });

export const transfer = (req, res) =>
  handle(res, async () => {
    const payload = req.validated ?? req.body;
    const result = await transactionService.transfer(req.user.id, {
      ...payload,
      deviceFingerprint: req.deviceFingerprint
    });
    return { status: 201, data: result };
  });

export const reverseTransaction = (req, res) =>
  handle(res, async () => {
    const result = await transactionService.reverse(req.user.id, req.body);
    return { status: 201, data: result };
  });
