import simulatorService from '../services/simulatorService.js';

const handle = async (res, fn) => {
  try {
    const result = await fn();
    return res.json(result);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error interno' });
  }
};

export const simulateLoan = (req, res) => handle(res, () => simulatorService.loanSimulator(req.user.id, req.body));
export const simulateSavings = (req, res) => handle(res, () => simulatorService.savingSimulator(req.user.id, req.body));
export const simulateInvestments = (req, res) => handle(res, () => simulatorService.investmentSimulator(req.user.id, req.body));
