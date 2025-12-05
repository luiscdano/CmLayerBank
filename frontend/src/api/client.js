const API_BASE = window.API_BASE || '';

let authToken = null;

export const setToken = (token) => {
  authToken = token || null;
};

const buildHeaders = (extra = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...extra
  };
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }
  return headers;
};

export const api = async (path, options = {}) => {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: buildHeaders(options.headers || {})
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const error = new Error(data?.message || 'Error en la API');
    error.status = res.status;
    error.data = data;
    throw error;
  }
  return data;
};

export const authApi = {
  login: (email, password) =>
    api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  me: () => api('/api/auth/me')
};

export const scoreApi = {
  get: () => api('/api/credit/score')
};

export const aiRateApi = {
  get: (accountId) => api(`/api/ai/interest-rate${accountId ? `?accountId=${accountId}` : ''}`)
};

export const insightsApi = {
  get: () => api('/api/ai/insights')
};
