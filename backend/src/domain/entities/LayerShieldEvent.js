class LayerShieldEvent {
  constructor({ id, userId, type, metadata, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.type = type;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default LayerShieldEvent;
