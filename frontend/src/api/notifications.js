import { api } from './client.js';

export const notificationsApi = {
  list: () => api('/api/notifications')
};

