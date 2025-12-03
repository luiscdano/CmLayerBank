class CreditScoreHistory {
  constructor({ id, userId, score, factors, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.score = Number(score);
    this.factors = factors || {};
    this.createdAt = createdAt;
  }
}

export default CreditScoreHistory;
