class VirtualBoxMember {
  constructor({ id, boxId, userId, role, approvalsRequired, joinedAt }) {
    this.id = id;
    this.boxId = boxId;
    this.userId = userId;
    this.role = role;
    this.approvalsRequired = approvalsRequired;
    this.joinedAt = joinedAt;
  }
}

export default VirtualBoxMember;
