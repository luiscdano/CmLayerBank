class ChildAccount {
  constructor({ id, guardianId, childName, nickname, balance, currency, spendingRules, createdAt }) {
    this.id = id;
    this.guardianId = guardianId;
    this.childName = childName;
    this.nickname = nickname;
    this.balance = Number(balance || 0);
    this.currency = currency || 'DOP';
    this.spendingRules = spendingRules || {};
    this.createdAt = createdAt;
  }
}

export default ChildAccount;
