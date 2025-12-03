class LayerShieldSettings {
  constructor({
    userId,
    ghostMode,
    hiddenAccounts,
    privacyRules,
    dynamicLocks,
    biometricsPlaceholder,
    updatedAt
  }) {
    this.userId = userId;
    this.ghostMode = Boolean(ghostMode);
    this.hiddenAccounts = hiddenAccounts || [];
    this.privacyRules = privacyRules || {};
    this.dynamicLocks = dynamicLocks || {};
    this.biometricsPlaceholder = Boolean(biometricsPlaceholder);
    this.updatedAt = updatedAt;
  }
}

export default LayerShieldSettings;
