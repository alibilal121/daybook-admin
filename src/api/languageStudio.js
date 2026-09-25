import api from './client';

const base = '/admin/learning';

export const getLesson       = (lessonId)      => api.get(`${base}/lessons/${lessonId}`).then(r => r.data);
export const getExercises    = (lessonId)      => api.get(`${base}/lessons/${lessonId}/exercises`).then(r => r.data);
export const bulkSave        = (lessonId, ex)  => api.post(`${base}/lessons/${lessonId}/exercises/bulk`, { exercises: ex }).then(r => r.data);
export const reorder         = (lessonId, o)   => api.post(`${base}/lessons/${lessonId}/exercises/reorder`, { order: o }).then(r => r.data);

export function parseOptions(opts) {
  if (!opts) return [];
  if (Array.isArray(opts)) return opts;
  try { const p = JSON.parse(opts); return Array.isArray(p) ? p : []; }
  catch { return []; }
}

export function newExerciseId() {
  return `tmp-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function emptyExercise(type = 'multiple-choice') {
  return {
    id: newExerciseId(),
    type,
    question: '',
    options: [],
    correct_answer: '',
    hint: '',
    difficulty: 1,
    xp_reward: 5,
    image_url: '',
    audio_url: '',
    video_url: '',
    metadata: null,
  };
}
