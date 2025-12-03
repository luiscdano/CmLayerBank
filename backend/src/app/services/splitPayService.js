import splitPayRepository from '../../domain/repositories/splitPayRepository.js';
import transactionService from './transactionService.js';

const aiWeighting = (members) => {
  const totalWeight = members.reduce((sum, member) => sum + member.weight, 0) || 1;
  return members.map((member) => {
    const dynamic = member.weight / totalWeight;
    const adjustment = member.aiAdjustment || 0;
    const finalWeight = Math.max(0.05, dynamic + adjustment);
    return { ...member, finalWeight };
  });
};

class SplitPayService {
  async createGroup(ownerId, payload) {
    const group = await splitPayRepository.createGroup({
      ownerId,
      name: payload.name,
      description: payload.description,
      settlementAccount: payload.settlementAccount
    });

    await splitPayRepository.addMember({
      groupId: group.id,
      userId: ownerId,
      weight: 1
    });

    return group;
  }

  async addMember(ownerId, groupId, memberPayload) {
    const group = await splitPayRepository.findGroupForUser(groupId, ownerId);
    if (!group || group.ownerId !== ownerId) {
      const error = new Error('Solo el propietario puede invitar miembros');
      error.status = 403;
      throw error;
    }

    return splitPayRepository.addMember({
      groupId,
      userId: memberPayload.userId,
      weight: memberPayload.weight,
      aiAdjustment: memberPayload.aiAdjustment
    });
  }

  async listGroups(userId) {
    return splitPayRepository.listGroupsForUser(userId);
  }

  async getGroup(userId, groupId) {
    const group = await splitPayRepository.findGroupForUser(groupId, userId);
    if (!group) {
      const error = new Error('No perteneces a este grupo');
      error.status = 404;
      throw error;
    }

    const members = await splitPayRepository.listMembers(groupId);
    const expenses = await splitPayRepository.listExpenses(groupId);

    return {
      group,
      members,
      expenses
    };
  }

  async createExpense(userId, groupId, payload) {
    const group = await splitPayRepository.findGroupForUser(groupId, userId);
    if (!group) {
      const error = new Error('No perteneces a este grupo');
      error.status = 404;
      throw error;
    }

    const members = await splitPayRepository.listMembers(groupId);
    const weightedMembers = aiWeighting(members);
    const totalWeight = weightedMembers.reduce((sum, member) => sum + member.finalWeight, 0);
    const amount = Number(payload.amount);

    const assignments = weightedMembers.map((member) => ({
      userId: member.userId,
      share: Number(((member.finalWeight / totalWeight) * amount).toFixed(2)),
      status: member.userId === payload.paidBy ? 'paid' : 'pending'
    }));

    const expense = await splitPayRepository.createExpense({
      groupId,
      paidBy: payload.paidBy,
      amount,
      description: payload.description,
      metadata: { ai: true }
    });

    const createdAssignments = await splitPayRepository.createAssignments(expense.id, assignments);

    if (group.settlementAccount && payload.autoSettle) {
      const delta = assignments
        .filter((assignment) => assignment.status === 'pending')
        .reduce((sum, assignment) => sum + assignment.share, 0);
      if (delta > 0) {
        await transactionService.deposit(group.ownerId, {
          accountId: group.settlementAccount,
          amount: delta,
          description: `SplitPay ${group.name} - liquidación automática`
        });
      }
    }

    return {
      expense,
      assignments: createdAssignments
    };
  }
}

const splitPayService = new SplitPayService();
export default splitPayService;
