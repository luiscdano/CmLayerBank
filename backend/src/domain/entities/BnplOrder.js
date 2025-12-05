class BnplOrder {
  constructor({ id, userId, merchantId, amount, installments, description, status, metadata, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.merchantId = merchantId;
    this.amount = Number(amount || 0);
    this.installments = installments;
    this.description = description;
    this.status = status;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default BnplOrder;
