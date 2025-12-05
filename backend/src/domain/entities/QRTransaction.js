class QRTransaction {
  constructor({ id, userId, merchantId, payload, amount, currency, status, type, metadata, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.merchantId = merchantId;
    this.payload = payload || {};
    this.amount = Number(amount || 0);
    this.currency = currency;
    this.status = status;
    this.type = type;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default QRTransaction;
