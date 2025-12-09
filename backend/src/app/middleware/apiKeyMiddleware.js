import apiKeyRepository from '../../domain/repositories/apiKeyRepository.js';

export const authenticateApiKey = async (req, res, next) => {
  try {
    const apiKey = req.get('x-api-key');
    if (!apiKey) {
      return res.status(401).json({ message: 'API key requerida' });
    }
    const key = await apiKeyRepository.findBySecret(apiKey);
    if (!key) {
      return res.status(401).json({ message: 'API key inválida o inactiva' });
    }
    req.apiKey = key;
    return next();
  } catch (error) {
    return res.status(500).json({ message: 'Error autenticando API key' });
  }
};
