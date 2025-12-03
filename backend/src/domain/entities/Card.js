class Card {
  constructor({
    id,
    userId,
    accountId,
    type,
    brand,
    last4,
    status,
    creditLimit,
    metadata,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.accountId = accountId;
    this.type = type;
    this.brand = brand;
    this.last4 = last4;
    this.status = status;
    this.creditLimit = Number(creditLimit ?? 0);
    this.metadata = metadata || {};
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

export default Card;
