import api from './client';
const base = '/admin/schools';

export const schoolsApi = {
  // Schools
  listSchools:   () => api.get(`${base}/schools`).then(r => r.data),
  getSchool:     (id) => api.get(`${base}/schools/${id}`).then(r => r.data),
  createSchool:  (body) => api.post(`${base}/schools`, body).then(r => r.data),
  updateSchool:  (id, body) => api.put(`${base}/schools/${id}`, body).then(r => r.data),
  deleteSchool:  (id) => api.delete(`${base}/schools/${id}`).then(r => r.data),
  schoolAnalytics: (id) => api.get(`${base}/schools/${id}/analytics`).then(r => r.data),

  // Classes
  listClasses:   (schoolId) => api.get(`${base}/classes`, { params: schoolId ? { school_id: schoolId } : {} }).then(r => r.data),
  getClass:      (id) => api.get(`${base}/classes/${id}`).then(r => r.data),
  createClass:   (body) => api.post(`${base}/classes`, body).then(r => r.data),
  updateClass:   (id, body) => api.put(`${base}/classes/${id}`, body).then(r => r.data),
  deleteClass:   (id) => api.delete(`${base}/classes/${id}`).then(r => r.data),
  classProgress: (id) => api.get(`${base}/classes/${id}/progress`).then(r => r.data),

  // Enrollments
  enroll:        (classId, user) => api.post(`${base}/classes/${classId}/enroll`, { user }).then(r => r.data),
  unenroll:      (enrollmentId) => api.delete(`${base}/enrollments/${enrollmentId}`).then(r => r.data),
};
