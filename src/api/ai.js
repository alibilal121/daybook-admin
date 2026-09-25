import api from './client';

const aiApi = {
  // Settings
  getSettings: () => api.get('/admin/ai/settings').then(r => r.data),
  updateSettings: (data) => api.put('/admin/ai/settings', data).then(r => r.data),

  // Keys
  setKey: (provider, key) =>
    api.post(`/admin/ai/keys/${provider}`, { key }).then(r => r.data),
  deleteKey: (provider) =>
    api.delete(`/admin/ai/keys/${provider}`).then(r => r.data),
  testKey: (provider) =>
    api.post(`/admin/ai/keys/${provider}/test`).then(r => r.data),
};

export default aiApi;
