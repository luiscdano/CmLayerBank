import { api } from './client.js';

export const accountsApi = {
  list: () => api('/api/accounts'),
  listTransactions: (accountId) => api(`/api/accounts/${accountId}/transactions`)
};

