import bnplService from './bnplService.js';
import bnplOrderRepository from '../../domain/repositories/bnplOrderRepository.js';
import bnplMerchantRepository from '../../domain/repositories/bnplMerchantRepository.js';

class BaasService {
  async checkout(apiKey, payload) {
    if (!apiKey?.userId) {
      const error = new Error('API key sin usuario asociado');
      error.status = 400;
      throw error;
    }
    const { amount, installments = 3, description, merchantId, productId } = payload || {};
    if (!amount || amount <= 0) {
      const error = new Error('Monto inválido');
      error.status = 400;
      throw error;
    }
    const merchant = merchantId ? await bnplMerchantRepository.findById(merchantId) : null;
    const order = await bnplService.createOrder(apiKey.userId, {
      amount: Number(amount),
      installments: Number(installments) || 3,
      merchantId: merchant?.id || merchantId || null,
      description: description || 'Checkout API',
      metadata: {
        partner: apiKey.partner,
        productId: productId || null
      },
      deviceFingerprint: 'api-key'
    });
    return order;
  }

  async listOrders(apiKey) {
    if (!apiKey?.userId) return [];
    return bnplOrderRepository.listByUser(apiKey.userId);
  }
}

const baasService = new BaasService();
export default baasService;
