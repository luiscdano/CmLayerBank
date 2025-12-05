class RiskEvent {
  constructor({ id, userId, type, level, context, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.type = type;
    this.level = level;
    this.context = context || {};
    this.createdAt = createdAt;
  }
}

export default RiskEvent;
