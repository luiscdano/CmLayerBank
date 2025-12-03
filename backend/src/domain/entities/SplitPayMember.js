class SplitPayMember {
  constructor({ id, groupId, userId, weight, aiAdjustment, joinedAt }) {
    this.id = id;
    this.groupId = groupId;
    this.userId = userId;
    this.weight = Number(weight);
    this.aiAdjustment = Number(aiAdjustment);
    this.joinedAt = joinedAt;
  }
}

export default SplitPayMember;
