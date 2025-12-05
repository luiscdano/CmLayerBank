class ChildRule {
  constructor({ id, childAccountId, maxAmount, allowedCategories, blockedCategories, schedule, createdAt }) {
    this.id = id;
    this.childAccountId = childAccountId;
    this.maxAmount = Number(maxAmount || 0);
    this.allowedCategories = allowedCategories || [];
    this.blockedCategories = blockedCategories || [];
    this.schedule = schedule || {}; // ej.: { weekday: ['09:00-20:00'] }
    this.createdAt = createdAt;
  }
}

export default ChildRule;
