import interestService from '../services/interestService.js';
import accountRepository from '../../domain/repositories/accountRepository.js';

export const getAiRate = async (req, res) => {
  try {
    const accountId = req.query.accountId;
    let targetAccount = accountId || req.user?.defaultAccountId;
    if (!targetAccount) {
      const accounts = await accountRepository.findAllByUser(req.user.id);
      if (!accounts.length) {
        return res.status(400).json({ message: 'accountId requerido' });
      }
      [targetAccount] = accounts.map((a) => a.id);
    }

    const simulation = await interestService.simulate(req.user.id, targetAccount, {
      hasRecurrentPayments: true,
      hasCardUsage: true
    });
    return res.json(simulation);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error en IA rate' });
  }
};
