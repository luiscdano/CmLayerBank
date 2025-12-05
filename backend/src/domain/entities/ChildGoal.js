class ChildGoal {
  constructor({ id, childAccountId, title, targetAmount, progress, reward, status, createdAt }) {
    this.id = id;
    this.childAccountId = childAccountId;
    this.title = title;
    this.targetAmount = Number(targetAmount || 0);
    this.progress = Number(progress || 0);
    this.reward = reward || null;
    this.status = status || 'active';
    this.createdAt = createdAt;
  }
}

export default ChildGoal;
