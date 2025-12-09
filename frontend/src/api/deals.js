import { api } from './client.js';

export const dealsApi = {
  list: () => api('/api/deals')
};

