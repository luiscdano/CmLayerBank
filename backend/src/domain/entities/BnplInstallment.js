class BnplInstallment {
  constructor({ id, orderId, number, dueDate, amount, status, paidAt, createdAt }) {
    this.id = id;
    this.orderId = orderId;
    this.number = number;
    this.dueDate = dueDate;
    this.amount = Number(amount || 0);
    this.status = status;
    this.paidAt = paidAt;
    this.createdAt = createdAt;
  }
}

export default BnplInstallment;
