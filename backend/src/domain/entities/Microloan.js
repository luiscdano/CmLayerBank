class Microloan {
  constructor({
    id,
    userId,
    amount,
    status,
    interestRate,
    termMonths,
    approvedAt,
    disbursedAt,
    metadata,
    createdAt
  }) {
    this.id = id;
    this.userId = userId;
    this.amount = Number(amount);
    this.status = status;
    this.interestRate = Number(interestRate);
    this.termMonths = termMonths;
    this.approvedAt = approvedAt;
    this.disbursedAt = disbursedAt;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default Microloan;
