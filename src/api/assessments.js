import api from './client';
const base = '/admin/curriculum/assessments';

export const assessmentsApi = {
  list:             (params = {}) => {
    // Pull the admin UI locale (falls back to 'en') so titles come back localized.
    let lang = 'en';
    try { lang = localStorage.getItem('admin_lang') || localStorage.getItem('locale') || 'en'; } catch {}
    return api.get(base, { params: { ...params, lang } }).then(r => r.data);
  },
  get:              (id) => {
    let lang = 'en';
    try { lang = localStorage.getItem('admin_lang') || localStorage.getItem('locale') || 'en'; } catch {}
    return api.get(`${base}/${id}`, { params: { lang } }).then(r => r.data);
  },
  create:           (body) => api.post(base, body).then(r => r.data),
  update:           (id, body) => api.put(`${base}/${id}`, body).then(r => r.data),
  remove:           (id) => api.delete(`${base}/${id}`).then(r => r.data),

  addBlueprint:     (id, body) => api.post(`${base}/${id}/blueprints`, body).then(r => r.data),
  updateBlueprint:  (bpId, body) => api.put(`${base}/blueprints/${bpId}`, body).then(r => r.data),
  removeBlueprint:  (bpId) => api.delete(`${base}/blueprints/${bpId}`).then(r => r.data),

  previewSelection: (id) => api.post(`${base}/${id}/preview-selection`).then(r => r.data),
};
