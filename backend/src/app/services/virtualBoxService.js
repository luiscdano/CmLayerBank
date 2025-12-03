import virtualBoxRepository from '../../domain/repositories/virtualBoxRepository.js';
import transactionService from './transactionService.js';

class VirtualBoxService {
  async createBox(ownerId, payload) {
    const box = await virtualBoxRepository.createBox({
      ownerId,
      name: payload.name,
      description: payload.description,
      rules: payload.rules,
      multiSig: payload.multiSig
    });

    await virtualBoxRepository.addMember({
      boxId: box.id,
      userId: ownerId,
      role: 'owner',
      approvalsRequired: payload.multiSig ? 2 : 1
    });

    return box;
  }

  async addMember(ownerId, boxId, payload) {
    const box = await virtualBoxRepository.findBoxForUser(boxId, ownerId);
    if (!box || box.ownerId !== ownerId) {
      const error = new Error('Solo el propietario puede administrar miembros');
      error.status = 403;
      throw error;
    }

    const role = payload.role || 'member';
    const approvalsRequired = payload.approvalsRequired ?? (box.multiSig ? 2 : 1);
    return virtualBoxRepository.addMember({
      boxId,
      userId: payload.userId,
      role,
      approvalsRequired
    });
  }

  async listBoxes(userId) {
    return virtualBoxRepository.listBoxes(userId);
  }

  async getBox(userId, boxId) {
    const box = await virtualBoxRepository.findBoxForUser(boxId, userId);
    if (!box) {
      const error = new Error('No perteneces a esta caja');
      error.status = 404;
      throw error;
    }

    const members = await virtualBoxRepository.listMembers(boxId);
    const transactions = await virtualBoxRepository.listTransactions(boxId);

    return {
      box,
      members,
      transactions
    };
  }

  async proposeTransaction(userId, boxId, payload) {
    await this.ensureMember(boxId, userId);
    const transaction = await virtualBoxRepository.createTransaction({
      boxId,
      type: payload.type,
      amount: payload.amount,
      description: payload.description,
      approvals: { [userId]: true },
      status: payload.type === 'deposit' ? 'approved' : 'pending'
    });

    if (payload.type === 'deposit') {
      await transactionService.deposit(userId, {
        accountId: payload.accountId,
        amount: payload.amount,
        description: `Virtual Box ${boxId} depósito`
      });
    }

    return transaction;
  }

  async approveTransaction(userId, boxId, transactionId, payload) {
    const box = await this.ensureMember(boxId, userId);
    const transactions = await virtualBoxRepository.listTransactions(boxId);
    const transaction = transactions.find((tx) => tx.id === transactionId);

    if (!transaction) {
      const error = new Error('Transacción no encontrada');
      error.status = 404;
      throw error;
    }

    transaction.approvals[userId] = payload.approve;
    const members = await virtualBoxRepository.listMembers(boxId);
    const requiredApprovals = Math.max(...members.map((member) => member.approvalsRequired));
    const approvalCount = Object.values(transaction.approvals).filter(Boolean).length;

    let updated = transaction;
    if (approvalCount >= requiredApprovals) {
      const ledger = await transactionService.withdraw(box.ownerId, {
        accountId: payload.accountId,
        amount: transaction.amount,
        description: `Virtual Box ${boxId} retiro`
      });
      updated = await virtualBoxRepository.updateTransaction(transaction.id, {
        status: 'approved',
        ledgerTransactionId: ledger.transaction.id,
        approvals: transaction.approvals
      });
    } else {
      updated = await virtualBoxRepository.updateTransaction(transaction.id, {
        approvals: transaction.approvals
      });
    }

    return updated;
  }

  async ensureMember(boxId, userId) {
    const box = await virtualBoxRepository.findBoxForUser(boxId, userId);
    if (!box) {
      const error = new Error('No perteneces a esta caja');
      error.status = 404;
      throw error;
    }
    return box;
  }
}

const virtualBoxService = new VirtualBoxService();
export default virtualBoxService;
