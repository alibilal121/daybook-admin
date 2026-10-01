import api from './client';

export const API_ORIGIN = 'https://realtime.erydu.com';

export const agentOfficeApi = {
  state: () => api.get('/admin/agent-office/state').then((r) => r.data),
  events: (params = {}) => api.get('/admin/agent-office/events', { params }).then((r) => r.data.events || []),
  registry: () => api.get('/admin/agent-office/registry').then((r) => r.data.agents || []),
  patchAgent: (agent, patch) => api.patch(`/admin/agent-office/registry/${encodeURIComponent(agent)}`, patch).then((r) => r.data),
  tasks: () => api.get('/admin/agent-office/tasks').then((r) => r.data.tasks || []),
  addTask: (t) => api.post('/admin/agent-office/tasks', t).then((r) => r.data),
  patchTask: (id, patch) => api.patch(`/admin/agent-office/tasks/${id}`, patch).then((r) => r.data),
  settings: () => api.get('/admin/agent-office/settings').then((r) => r.data),
  setFreeze: (value) => api.put('/admin/agent-office/settings/freeze', { value }).then((r) => r.data),
};
