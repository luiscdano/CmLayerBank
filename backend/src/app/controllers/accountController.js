import accountService from '../services/accountService.js';

const handleError = (res, error) => {
  const status = error.status || 500;
  return res.status(status).json({ message: error.message || 'Error interno' });
};

export const createAccount = async (req, res) => {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }
    const account = await accountService.createAccount(req.user.id, req.body);
    const { id, name, type, currency, balance, createdAt } = account;
    return res
      .status(201)
      .json({ id, name, type, currency, balance, createdAt });
  } catch (error) {
    return handleError(res, error);
  }
};

export const listAccounts = async (req, res) => {
  try {
    const accounts = await accountService.listAccounts(req.user.id);
    return res.json(accounts);
  } catch (error) {
    return handleError(res, error);
  }
};

export const getAccount = async (req, res) => {
  try {
    const account = await accountService.getAccount(req.user.id, req.params.accountId);
    return res.json(account);
  } catch (error) {
    return handleError(res, error);
  }
};

export const createSubaccount = async (req, res) => {
  try {
    const subaccount = await accountService.createSubaccount(
      req.user.id,
      req.params.accountId,
      req.body
    );
    return res.status(201).json(subaccount);
  } catch (error) {
    return handleError(res, error);
  }
};

export const listSubaccounts = async (req, res) => {
  try {
    const subaccounts = await accountService.listSubaccounts(req.user.id, req.params.accountId);
    return res.json(subaccounts);
  } catch (error) {
    return handleError(res, error);
  }
};

export const createTransaction = async (req, res) => {
  try {
    const data = await accountService.createTransaction(
      req.user.id,
      req.params.accountId,
      req.body
    );
    return res.status(201).json(data);
  } catch (error) {
    return handleError(res, error);
  }
};

export const listTransactions = async (req, res) => {
  try {
    const transactions = await accountService.listTransactions(req.user.id, req.params.accountId);
    return res.json(transactions);
  } catch (error) {
    return handleError(res, error);
  }
};
