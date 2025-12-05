class QRTransaction {
  constructor({ id, userId, merchantId, payload, amount, status, createdAt, metadata }) {
    this.id = id;
    this.userId = userId;
    this.merchantId = merchantId;
    this.payload = payload || {};
    this.amount = Number(amount || 0);
    this.status = status;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default QRTransaction;
