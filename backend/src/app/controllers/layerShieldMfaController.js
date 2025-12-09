import layerShieldService from '../services/layerShieldService.js';

export const requestMfa = async (req, res) => {
  try {
    const data = await layerShieldService.generateMfaCode(req.user.id);
    // En producción: enviar por SMS/Email. Aquí devolvemos preview parcial.
    return res.json({ expiresIn: data.expiresIn, preview: data.code.slice(0, 2) });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error MFA' });
  }
};

export const verifyMfa = async (req, res) => {
  try {
    const code = req.body.code;
    const result = await layerShieldService.verifyMfaCode(req.user.id, code);
    return res.json(result);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error MFA' });
  }
};

export const bindDevice = async (req, res) => {
  try {
    const deviceName = req.body.deviceName || 'device';
    const fingerprint = req.get('x-device-fingerprint') || req.body.fingerprint || null;
    const result = await layerShieldService.bindDevice(req.user.id, deviceName, fingerprint);
    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error vinculando dispositivo' });
  }
};

export const trustCurrentFingerprint = async (req, res) => {
  try {
    const fingerprint = req.get('x-device-fingerprint') || req.body.fingerprint || null;
    const deviceName = req.body.deviceName || 'trusted-device';
    const result = await layerShieldService.trustFingerprint(req.user.id, fingerprint, deviceName);
    return res.status(201).json(result);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error confiando dispositivo' });
  }
};
