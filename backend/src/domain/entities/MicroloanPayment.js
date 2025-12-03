class MicroloanPayment {
  constructor({ id, loanId, dueDate, amount, status, paidAt, ledgerTransactionId }) {
    this.id = id;
    this.loanId = loanId;
    this.dueDate = dueDate;
    this.amount = Number(amount);
    this.status = status;
    this.paidAt = paidAt;
    this.ledgerTransactionId = ledgerTransactionId;
  }
}

export default MicroloanPayment;
