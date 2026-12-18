const API_BASE = import.meta.env.VITE_API_URL || '/api';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(
      data.message || 'Something went wrong. Please try again.',
      response.status,
      data.errors || {}
    );
  }

  return data;
}

export const authApi = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),
};

export const applicationsApi = {
  list: (token, params = {}) => {
    const query = new URLSearchParams();
    if (params.search) query.set('search', params.search);
    if (params.status && params.status !== 'All') query.set('status', params.status);
    if (params.type && params.type !== 'All') query.set('type', params.type);
    if (params.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return request(`/applications${qs ? `?${qs}` : ''}`, { token });
  },
  create: (token, payload) =>
    request('/applications', { method: 'POST', body: payload, token }),
  update: (token, id, payload) =>
    request(`/applications/${id}`, { method: 'PUT', body: payload, token }),
  patch: (token, id, payload) =>
    request(`/applications/${id}`, { method: 'PATCH', body: payload, token }),
  remove: (token, id) =>
    request(`/applications/${id}`, { method: 'DELETE', token }),
};
