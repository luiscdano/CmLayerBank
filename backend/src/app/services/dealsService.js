import marketplaceService from './marketplaceService.js';

const defaultDeals = [
  {
    title: 'Pay in 3 La Sirena',
    category: 'retail',
    description: 'Divide tu compra de supermercado en 3 sin interés',
    tag: 'BNPL',
    merchantHint: 'la-sirena'
  },
  {
    title: 'Tech en cuotas',
    category: 'tech',
    description: 'Gadgets en 4 pagos con IA rate preferente',
    tag: 'BNPL',
    merchantHint: 'tecnoplus'
  }
];

class DealsService {
  async list() {
    const products = await marketplaceService.listProducts();
    return defaultDeals.map((deal) => {
      const product =
        products.find(
          (p) =>
            p.metadata?.hint === deal.merchantHint ||
            p.merchantId?.includes(deal.merchantHint) ||
            p.name.toLowerCase().includes(deal.merchantHint)
        ) || null;
      return { ...deal, product };
    });
  }
}

const dealsService = new DealsService();
export default dealsService;
