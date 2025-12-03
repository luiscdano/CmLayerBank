class Subaccount {
  constructor({
    id,
    accountId,
    name,
    goalAmount,
    balance,
    createdAt
  }) {
    this.id = id;
    this.accountId = accountId;
    this.name = name;
    this.goalAmount = goalAmount !== null && goalAmount !== undefined ? Number(goalAmount) : null;
    this.balance = Number(balance);
    this.createdAt = createdAt;
  }
}

export default Subaccount;
