import productRepository from '../../domain/repositories/productRepository.js';

class MarketplaceService {
  async listProducts() {
    await productRepository.ensureSeeded();
    return productRepository.list({ status: 'active' });
  }

  async createProduct(payload) {
    const { merchantId, name, price, currency, status, metadata } = payload;
    return productRepository.create({
      merchantId,
      name,
      price,
      currency,
      status,
      metadata
    });
  }
}

const marketplaceService = new MarketplaceService();
export default marketplaceService;
