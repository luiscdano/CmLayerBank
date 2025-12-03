class VirtualBox {
  constructor({ id, ownerId, name, description, balance, rules, multiSig, createdAt }) {
    this.id = id;
    this.ownerId = ownerId;
    this.name = name;
    this.description = description;
    this.balance = Number(balance);
    this.rules = rules || {};
    this.multiSig = Boolean(multiSig);
    this.createdAt = createdAt;
  }
}

export default VirtualBox;
