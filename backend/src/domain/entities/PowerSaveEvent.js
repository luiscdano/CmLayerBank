class PowerSaveEvent {
  constructor({
    id,
    goalId,
    transactionAmount,
    roundUpAmount,
    contribution,
    description,
    metadata,
    createdAt
  }) {
    this.id = id;
    this.goalId = goalId;
    this.transactionAmount = Number(transactionAmount);
    this.roundUpAmount = Number(roundUpAmount);
    this.contribution = Number(contribution);
    this.description = description;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default PowerSaveEvent;
