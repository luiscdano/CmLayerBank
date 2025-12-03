import layerShieldRepository from '../../domain/repositories/layerShieldRepository.js';

class LayerShieldService {
  async getSettings(userId) {
    let settings = await layerShieldRepository.getSettings(userId);
    if (!settings) {
      settings = await layerShieldRepository.upsertSettings(userId, {
        ghostMode: false,
        hiddenAccounts: [],
        privacyRules: {},
        dynamicLocks: {},
        biometricsPlaceholder: false
      });
    }
    const events = await layerShieldRepository.listEvents(userId);
    return { settings, events };
  }

  async updateSettings(userId, payload) {
    const current = (await layerShieldRepository.getSettings(userId)) || {
      ghostMode: false,
      hiddenAccounts: [],
      privacyRules: {},
      dynamicLocks: {},
      biometricsPlaceholder: false
    };

    const settings = await layerShieldRepository.upsertSettings(userId, {
      ghostMode: payload.ghostMode ?? current.ghostMode,
      hiddenAccounts: payload.hiddenAccounts ?? current.hiddenAccounts,
      privacyRules: payload.privacyRules ?? current.privacyRules,
      dynamicLocks: payload.dynamicLocks ?? current.dynamicLocks,
      biometricsPlaceholder:
        payload.biometricsPlaceholder ?? current.biometricsPlaceholder
    });
    await layerShieldRepository.logEvent(userId, 'settings_updated', payload);
    return { settings };
  }

  async triggerGhostMode(userId, enabled) {
    const settings = await layerShieldRepository.upsertSettings(userId, {
      ghostMode: enabled,
      hiddenAccounts: [],
      privacyRules: {},
      dynamicLocks: {}
    });
    await layerShieldRepository.logEvent(userId, enabled ? 'ghost_enabled' : 'ghost_disabled');
    return settings;
  }
}

const layerShieldService = new LayerShieldService();
export default layerShieldService;
