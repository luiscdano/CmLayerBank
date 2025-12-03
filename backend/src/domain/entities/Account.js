class Account {
  constructor({ id, userId, name, type, currency, balance, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.name = name;
    this.type = type;
    this.currency = currency;
    this.balance = Number(balance);
    this.createdAt = createdAt;
  }
}

export default Account;
