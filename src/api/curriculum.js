import api from './client';

const getBase = () =>
  (typeof window !== 'undefined' && window.location.pathname.indexOf('/marketplace/') === 0)
    ? '/admin/marketplace'
    : '/admin/curriculum';

export const crud = (resource) => ({
  list:   (params = {}) => api.get(`${getBase()}/${resource}`, { params: { lang: localStorage.getItem('admin_lang') || 'en', ...params } }).then(r => r.data),
  get:    (id) => api.get(`${getBase()}/${resource}/${id}`).then(r => r.data),
  create: (data) => api.post(`${getBase()}/${resource}`, data).then(r => r.data),
  update: (id, data) => api.put(`${getBase()}/${resource}/${id}`, data).then(r => r.data),
  remove: (id) => api.delete(`${getBase()}/${resource}/${id}`).then(r => r.data),
});

export const getGradeTree = (gradeId) =>
  api.get(`${getBase()}/grades/${gradeId}/tree`).then(r => r.data);

// ── Lesson content (studio) ──
export const lessonMetaApi = {
  update: (id, patch) => api.put(`${getBase()}/lessons/${id}`, patch).then(r => r.data),
};

export const lessonDraftApi = {
  schedule:   (id, when) => api.post(`${getBase()}/lessons/${id}/schedule`, { when }).then(r => r.data),
  publishDue: () => api.post(`${getBase()}/lessons/publish-due`).then(r => r.data),
  listByStatus: (params) => api.get(`${getBase()}/lessons-list/by-status`, { params }).then(r => r.data),
};

export const lessonPathApi = {
  get: (id) => api.get(`${getBase()}/lessons/${id}/path`).then(r => r.data),
};

export const lessonContentApi = {
  get:       (id) => api.get(`${getBase()}/lessons/${id}/content`).then(r => r.data),
  save:      (id, content) => api.put(`${getBase()}/lessons/${id}/content`, content).then(r => r.data),
  publish:   (id) => api.post(`${getBase()}/lessons/${id}/publish`).then(r => r.data),
  unpublish: (id) => api.post(`${getBase()}/lessons/${id}/unpublish`).then(r => r.data),
};

// ── Bulk import ──
export const importPreview = (csv) =>
  api.post(`${getBase()}/items/import/preview`, { csv }).then(r => r.data);

export const importCommit = (csv) =>
  api.post(`${getBase()}/items/import/commit`, { csv }).then(r => r.data);

// ── Adventure game questions (question_bank, topic = lesson_id) ──
export const gameQuestionsApi = {
  list: (lessonId, questionType) =>
    api.get('/admin/learning/questions', {
      params: { topic: lessonId, type: questionType, limit: 100 },
    }).then(r => r.data),
  saveForLesson: (body) =>
    api.post('/admin/learning/questions/for-lesson', body).then(r => r.data),
};

export const getCurriculumOverview = () => api.get('/admin/curriculum/overview').then(r => r.data);
