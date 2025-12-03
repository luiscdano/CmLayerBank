class CreditScore {
  constructor({ userId, score, factors, updatedAt }) {
    this.userId = userId;
    this.score = Number(score);
    this.factors = factors || {};
    this.updatedAt = updatedAt;
  }
}

export default CreditScore;
