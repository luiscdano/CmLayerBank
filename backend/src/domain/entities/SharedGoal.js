class SharedGoal {
  constructor({
    id,
    ownerId,
    accountId,
    name,
    description,
    targetAmount,
    currentAmount,
    deadline,
    status,
    autosaveEnabled,
    autosaveAmount,
    autosaveFrequency,
    powerSaveMode,
    roundUpTo,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.ownerId = ownerId;
    this.accountId = accountId;
    this.name = name;
    this.description = description;
    this.targetAmount = Number(targetAmount);
    this.currentAmount = Number(currentAmount);
    this.deadline = deadline;
    this.status = status;
    this.autosaveEnabled = Boolean(autosaveEnabled);
    this.autosaveAmount = Number(autosaveAmount);
    this.autosaveFrequency = autosaveFrequency;
    this.powerSaveMode = Boolean(powerSaveMode);
    this.roundUpTo = Number(roundUpTo);
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

export default SharedGoal;
