class SharedGoalContribution {
  constructor({
    id,
    goalId,
    userId,
    amount,
    type,
    message,
    reference,
    ledgerTransactionId,
    metadata,
    createdAt
  }) {
    this.id = id;
    this.goalId = goalId;
    this.userId = userId;
    this.amount = Number(amount);
    this.type = type;
    this.message = message;
    this.reference = reference;
    this.ledgerTransactionId = ledgerTransactionId;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default SharedGoalContribution;
