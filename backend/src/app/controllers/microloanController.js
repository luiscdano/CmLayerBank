import microloanService from '../services/microloanService.js';

const handle = async (res, fn, status = 200) => {
  try {
    const result = await fn();
    return res.status(status).json(result);
  } catch (error) {
    const code = error.status || 500;
    return res.status(code).json({ message: error.message || 'Error interno' });
  }
};

export const requestMicroloan = (req, res) =>
  handle(res, () => microloanService.requestLoan(req.user.id, req.body), 201);

export const evaluateMicroloan = (req, res) =>
  handle(res, () => microloanService.evaluateLoan(req.user.id, req.params.loanId));

export const disburseMicroloan = (req, res) =>
  handle(res, () => microloanService.disburseLoan(req.user.id, req.params.loanId, req.body.accountId));

export const listMicroloans = (req, res) => handle(res, () => microloanService.listLoans(req.user.id));

export const repayMicroloan = (req, res) =>
  handle(res, () =>
    microloanService.repayInstallment(
      req.user.id,
      req.params.paymentId,
      req.body.accountId,
      req.deviceFingerprint
    )
  );
