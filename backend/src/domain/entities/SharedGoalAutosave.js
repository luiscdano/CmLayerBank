class SharedGoalAutosave {
  constructor({ id, goalId, amount, frequency, nextRun, lastRun, active, metadata, createdAt }) {
    this.id = id;
    this.goalId = goalId;
    this.amount = Number(amount);
    this.frequency = frequency;
    this.nextRun = nextRun;
    this.lastRun = lastRun;
    this.active = Boolean(active);
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default SharedGoalAutosave;
