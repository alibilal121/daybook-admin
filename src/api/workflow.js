import api from './client';
const base = '/admin/curriculum/workflow';

export const workflowApi = {
  dashboard: () => api.get(`${base}/dashboard`).then(r => r.data),
  pending:   (lang = 'en') => api.get(`${base}/pending`, { params: { lang } }).then(r => r.data),
  history:   (type, id) => api.get(`${base}/history/${type}/${id}`).then(r => r.data),

  submit:  (type, id, comment) => api.post(`${base}/${type}/${id}/submit`,  { comment }).then(r => r.data),
  approve: (type, id, comment) => api.post(`${base}/${type}/${id}/approve`, { comment }).then(r => r.data),
  reject:  (type, id, comment) => api.post(`${base}/${type}/${id}/reject`,  { comment }).then(r => r.data),
  publish: (type, id, comment) => api.post(`${base}/${type}/${id}/publish`, { comment }).then(r => r.data),
  archive: (type, id, comment) => api.post(`${base}/${type}/${id}/archive`, { comment }).then(r => r.data),
};
