import microloanRepository from '../../domain/repositories/microloanRepository.js';
import creditScoreService from './creditScoreService.js';
import transactionService from './transactionService.js';

class MicroloanService {
  async requestLoan(userId, payload) {
    const amount = Number(payload.amount);
    if (amount < 500 || amount > 20000) {
      const error = new Error('Monto fuera del rango permitido');
      error.status = 400;
      throw error;
    }

    const term = payload.termMonths ?? 6;
    const interestRate = 12;
    const loan = await microloanRepository.createLoan({
      userId,
      amount,
      interestRate,
      termMonths: term,
      metadata: { purpose: payload.purpose }
    });
    return loan;
  }

  async evaluateLoan(userId, loanId) {
    const { score } = await creditScoreService.getScore(userId);
    const approvalThreshold = 550;
    const approved = score.score >= approvalThreshold;
    const status = approved ? 'approved' : 'rejected';
    const loan = await microloanRepository.updateLoan(loanId, {
      status,
      approvedAt: new Date().toISOString()
    });
    if (approved) {
      const schedule = this.buildSchedule(loan.amount, loan.interestRate, loan.termMonths);
      await microloanRepository.createPaymentSchedule(loan.id, schedule);
    }
    return loan;
  }

  async disburseLoan(userId, loanId, accountId) {
    const loan = await microloanRepository.findLoan(loanId, userId);
    if (!loan || loan.status !== 'approved') {
      const error = new Error('El préstamo no está aprobado');
      error.status = 400;
      throw error;
    }

    const ledger = await transactionService.deposit(userId, {
      accountId,
      amount: loan.amount,
      description: `Desembolso microcrédito ${loan.id}`
    });

    const updated = await microloanRepository.updateLoan(loan.id, {
      status: 'disbursed',
      disbursedAt: new Date().toISOString(),
      metadata: {
        ...loan.metadata,
        ledgerTransactionId: ledger.transaction.id
      }
    });

    return updated;
  }

  async repayInstallment(userId, paymentId, accountId, deviceFingerprint) {
    const payment = await microloanRepository.findPaymentById(paymentId);
    if (!payment) {
      const error = new Error('Cuota no encontrada');
      error.status = 404;
      throw error;
    }
    const loan = await microloanRepository.findLoan(payment.loanId, userId);
    if (!loan) {
      const error = new Error('No tienes acceso a este préstamo');
      error.status = 403;
      throw error;
    }

    await layerShieldService.ensureMfaIfEnabled(userId);

    const ledger = await transactionService.withdraw(userId, {
      accountId,
      amount: payment.amount,
      description: `Pago microcrédito ${loan.id}`,
      deviceFingerprint
    });

    const updatedPayment = await microloanRepository.markPayment(payment.id, {
      status: 'paid',
      paidAt: new Date().toISOString(),
      ledgerTransactionId: ledger.transaction.id
    });

    return { payment: updatedPayment, ledger };
  }

  async listLoans(userId) {
    const loans = await microloanRepository.listLoans(userId);
    const enriched = await Promise.all(
      loans.map(async (loan) => {
        const payments = await microloanRepository.listPayments(loan.id);
        return { ...loan, payments };
      })
    );
    return enriched;
  }

  buildSchedule(amount, rate, term) {
    const monthlyRate = rate / 100 / 12;
    const payment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -term));
    const schedule = [];
    for (let i = 1; i <= term; i += 1) {
      const dueDate = new Date();
      dueDate.setMonth(dueDate.getMonth() + i);
      schedule.push({
        dueDate: dueDate.toISOString().slice(0, 10),
        amount: Number(payment.toFixed(2))
      });
    }
    return schedule;
  }
}

const microloanService = new MicroloanService();
export default microloanService;
