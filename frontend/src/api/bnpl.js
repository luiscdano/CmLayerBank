import { api } from './client.js';

export const bnplApi = {
  listMerchants: () => api('/api/bnpl/merchants'),
  listOrders: () => api('/api/bnpl/orders'),
  createOrder: ({ merchantId, amount, installments, description, qrData }) =>
    api('/api/bnpl/orders', {
      method: 'POST',
      body: JSON.stringify({
        merchantId: merchantId || undefined,
        amount,
        installments,
        description,
        qrData
      })
    }),
  payInstallment: ({ installmentId, amount }) =>
    api('/api/bnpl/payments', {
      method: 'POST',
      body: JSON.stringify({ installmentId, amount })
    })
};
