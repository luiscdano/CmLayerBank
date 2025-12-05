class Guardian {
  constructor({ id, userId, fullName, relation, contact, createdAt }) {
    this.id = id;
    this.userId = userId;
    this.fullName = fullName;
    this.relation = relation; // padre/madre/tutor
    this.contact = contact || {};
    this.createdAt = createdAt;
  }
}

export default Guardian;
