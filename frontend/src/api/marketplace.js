import { api } from './client.js';

export const marketplaceApi = {
  listProducts: () => api('/api/marketplace/products')
};

