class SharedGoalMember {
  constructor({ id, goalId, userId, role, permissions, joinedAt }) {
    this.id = id;
    this.goalId = goalId;
    this.userId = userId;
    this.role = role;
    this.permissions = permissions || {};
    this.joinedAt = joinedAt;
  }
}

export default SharedGoalMember;
