import api from './client';

const base = '/admin/legal';

export const pagesApi = {
  list:      (params = {}) => api.get(base, { params }).then(r => r.data),
  get:       (id) => api.get(`${base}/${id}`).then(r => r.data),
  create:    (body) => api.post(base, body).then(r => r.data),
  update:    (id, body) => api.put(`${base}/${id}`, body).then(r => r.data),
  remove:    (id) => api.delete(`${base}/${id}`).then(r => r.data),
  hardRemove:(id) => api.delete(`${base}/${id}?hard=1`).then(r => r.data),
  slugCheck: (slug, excludeId) => api.get(`${base}/slug-check`, {
    params: { slug, exclude_id: excludeId || undefined }
  }).then(r => r.data),
};
