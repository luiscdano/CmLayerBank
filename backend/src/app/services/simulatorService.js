import simulatorRepository from '../../domain/repositories/simulatorRepository.js';

const amortizationFrench = (amount, rate, term) => {
  const monthlyRate = rate / 100 / 12;
  const payment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term));
  const schedule = [];
  let balance = amount;
  for (let i = 1; i <= term; i += 1) {
    const interest = balance * monthlyRate;
    const principal = payment - interest;
    balance -= principal;
    schedule.push({ installment: i, payment: payment.toFixed(2), interest: interest.toFixed(2), principal: principal.toFixed(2), balance: Math.max(balance, 0).toFixed(2) });
  }
  return { payment: payment.toFixed(2), schedule };
};

const amortizationGerman = (amount, rate, term) => {
  const monthlyRate = rate / 100 / 12;
  const principal = amount / term;
  const schedule = [];
  let balance = amount;
  for (let i = 1; i <= term; i += 1) {
    const interest = balance * monthlyRate;
    const payment = principal + interest;
    balance -= principal;
    schedule.push({ installment: i, payment: payment.toFixed(2), interest: interest.toFixed(2), principal: principal.toFixed(2), balance: Math.max(balance, 0).toFixed(2) });
  }
  return { schedule };
};

class SimulatorService {
  async loanSimulator(userId, payload) {
    const french = amortizationFrench(payload.amount, payload.rate, payload.termMonths);
    const german = amortizationGerman(payload.amount, payload.rate, payload.termMonths);
    const result = { french, german };
    await simulatorRepository.log(userId, 'loan', payload, result);
    return result;
  }

  async savingSimulator(userId, payload) {
    const { monthly, months, rate } = payload;
    const monthlyRate = rate / 100 / 12;
    let balance = 0;
    for (let i = 0; i < months; i += 1) {
      balance = (balance + monthly) * (1 + monthlyRate);
    }
    const result = { futureValue: balance.toFixed(2) };
    await simulatorRepository.log(userId, 'saving', payload, result);
    return result;
  }

  async investmentSimulator(userId, payload) {
    const { initial, contribution, rate, years } = payload;
    const yearlyRate = rate / 100;
    let balance = initial;
    for (let i = 0; i < years; i += 1) {
      balance = (balance + contribution * 12) * (1 + yearlyRate);
    }
    const result = { projected: balance.toFixed(2) };
    await simulatorRepository.log(userId, 'investment', payload, result);
    return result;
  }
}

const simulatorService = new SimulatorService();
export default simulatorService;
