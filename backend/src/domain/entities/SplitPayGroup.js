class SplitPayGroup {
  constructor({ id, ownerId, name, description, settlementAccount, createdAt }) {
    this.id = id;
    this.ownerId = ownerId;
    this.name = name;
    this.description = description;
    this.settlementAccount = settlementAccount;
    this.createdAt = createdAt;
  }
}

export default SplitPayGroup;
