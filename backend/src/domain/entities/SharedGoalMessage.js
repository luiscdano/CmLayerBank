class SharedGoalMessage {
  constructor({ id, goalId, userId, content, createdAt }) {
    this.id = id;
    this.goalId = goalId;
    this.userId = userId;
    this.content = content;
    this.createdAt = createdAt;
  }
}

export default SharedGoalMessage;
