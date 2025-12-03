class AccountTransaction {
  constructor({
    id,
    accountId,
    subaccountId,
    type,
    amount,
    description,
    balanceAfter,
    createdAt,
    reference,
    status,
    reversalOf,
    metadata,
    userId
  }) {
    this.id = id;
    this.accountId = accountId;
    this.subaccountId = subaccountId;
    this.type = type;
    this.amount = Number(amount);
    this.description = description;
    this.balanceAfter = Number(balanceAfter);
    this.createdAt = createdAt;
    this.reference = reference;
    this.status = status;
    this.reversalOf = reversalOf;
    this.metadata = metadata || {};
    this.userId = userId;
  }
}

export default AccountTransaction;
