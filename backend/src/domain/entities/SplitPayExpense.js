class SplitPayExpense {
  constructor({ id, groupId, paidBy, amount, description, metadata, createdAt }) {
    this.id = id;
    this.groupId = groupId;
    this.paidBy = paidBy;
    this.amount = Number(amount);
    this.description = description;
    this.metadata = metadata || {};
    this.createdAt = createdAt;
  }
}

export default SplitPayExpense;
