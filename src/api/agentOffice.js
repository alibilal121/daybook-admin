import api from './client';

export const API_ORIGIN = 'https://realtime.erydu.com';

export const agentOfficeApi = {
  state: () => api.get('/admin/agent-office/state').then((r) => r.data),
  events: (params = {}) => api.get('/admin/agent-office/events', { params }).then((r) => r.data.events || []),
};
