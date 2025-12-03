class KycRecord {
  constructor({
    id,
    userId,
    fullName,
    documentType,
    documentNumber,
    selfieUrl,
    status,
    attemptCount,
    lastAttempt,
    verifiedAt,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.userId = userId;
    this.fullName = fullName;
    this.documentType = documentType;
    this.documentNumber = documentNumber;
    this.selfieUrl = selfieUrl || null;
    this.status = status;
    this.attemptCount = attemptCount ?? 0;
    this.lastAttempt = lastAttempt || null;
    this.verifiedAt = verifiedAt || null;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }
}

export default KycRecord;
