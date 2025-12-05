class BNPLContract {
  constructor({ id, userId, merchantId, amount, installments, status, description, metadata, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.merchantId = merchantId;
    this.amount = Number(amount || 0);
    this.installments = installments;
    this.status = status;
    this.description = description;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default BNPLContract;
