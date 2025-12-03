class VirtualBoxTransaction {
  constructor({
    id,
    boxId,
    type,
    amount,
    description,
    status,
    approvals,
    ledgerTransactionId,
    createdAt
  }) {
    this.id = id;
    this.boxId = boxId;
    this.type = type;
    this.amount = Number(amount);
    this.description = description;
    this.status = status;
    this.approvals = approvals || {};
    this.ledgerTransactionId = ledgerTransactionId;
    this.createdAt = createdAt;
  }
}

export default VirtualBoxTransaction;
