class BnplMerchant {
  constructor({ id, name, category, qrPayload, createdAt }) {
    this.id = id;
    this.name = name;
    this.category = category;
    this.qrPayload = qrPayload || {};
    this.createdAt = createdAt;
  }
}

export default BnplMerchant;
