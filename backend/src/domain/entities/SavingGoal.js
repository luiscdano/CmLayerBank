class SavingGoal {
  constructor({
    id,
    userId,
    accountId,
    name,
    description,
    targetAmount,
    currentAmount,
    deadline,
    status,
    aiScore,
    aiRecommendation,
    powerSaveMode,
    roundUpTo,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.accountId = accountId;
    this.name = name;
    this.description = description;
    this.targetAmount = Number(targetAmount);
    this.currentAmount = Number(currentAmount);
    this.deadline = deadline;
    this.status = status;
    this.aiScore = aiScore !== null && aiScore !== undefined ? Number(aiScore) : null;
    this.aiRecommendation = aiRecommendation;
    this.powerSaveMode = Boolean(powerSaveMode);
    this.roundUpTo = Number(roundUpTo);
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

export default SavingGoal;
