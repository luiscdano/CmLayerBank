class SplitPayAssignment {
  constructor({ id, expenseId, userId, share, status }) {
    this.id = id;
    this.expenseId = expenseId;
    this.userId = userId;
    this.share = Number(share);
    this.status = status;
  }
}

export default SplitPayAssignment;
