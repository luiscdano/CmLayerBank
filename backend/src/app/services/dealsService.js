import marketplaceService from './marketplaceService.js';

const defaultDeals = [
  {
    id: 'deal-1',
    title: 'Pay in 3 La Sirena',
    category: 'retail',
    description: 'Divide tu compra de supermercado en 3 sin interés',
    tag: 'BNPL',
    merchantHint: 'la-sirena'
  },
  {
    id: 'deal-2',
    title: 'Tech en cuotas',
    category: 'tech',
    description: 'Gadgets en 4 pagos con IA rate preferente',
    tag: 'BNPL',
    merchantHint: 'tecnoplus'
  }
];

const customDeals = [];

class DealsService {
  async list() {
    const products = await marketplaceService.listProducts();
    const buildDeal = (deal) => {
      const product =
        products.find(
          (p) =>
            p.metadata?.hint === deal.merchantHint ||
            p.merchantId?.includes(deal.merchantHint) ||
            p.name.toLowerCase().includes(deal.merchantHint)
        ) || null;
      return { ...deal, product };
    };
    return [...defaultDeals.map(buildDeal), ...customDeals.map(buildDeal)];
  }

  async create(payload) {
    const id = payload.id || `deal-${Date.now()}`;
    customDeals.push({
      id,
      title: payload.title,
      category: payload.category || 'retail',
      description: payload.description || '',
      tag: payload.tag || 'BNPL',
      merchantHint: payload.merchantHint || ''
    });
    return customDeals.find((d) => d.id === id);
  }
}

const dealsService = new DealsService();
export default dealsService;
