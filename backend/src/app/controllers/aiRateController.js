import interestService from '../services/interestService.js';

export const getAiRate = async (req, res) => {
  try {
    const accountId = req.query.accountId;
    const targetAccount = accountId || req.user?.defaultAccountId;
    if (!targetAccount) {
      return res.status(400).json({ message: 'accountId requerido' });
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
