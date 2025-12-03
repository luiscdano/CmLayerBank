class AiInterestHistory {
  constructor({ id, accountId, rate, amount, factors, appliedAt }) {
    this.id = id;
    this.accountId = accountId;
    this.rate = Number(rate);
    this.amount = Number(amount);
    this.factors = factors || {};
    this.appliedAt = appliedAt;
  }
}

export default AiInterestHistory;
