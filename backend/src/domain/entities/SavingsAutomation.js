class SavingsAutomation {
  constructor({
    id,
    userId,
    accountId,
    amount,
    frequency,
    nextRun,
    lastRun,
    status,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.accountId = accountId;
    this.amount = Number(amount);
    this.frequency = frequency;
    this.nextRun = nextRun;
    this.lastRun = lastRun;
    this.status = status;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

export default SavingsAutomation;
