import { adminText } from '../i18n/adminText';
import api from './client';

const base = '/admin/clips';

export const clipsApi = {
  listVideos:      (params)          => api.get(`${base}/videos`, { params }).then((r) => r.data),
  getVideo:        (id)              => api.get(`${base}/videos/${id}`).then((r) => r.data),
  createVideo:     (body)            => api.post(`${base}/videos`, body).then((r) => r.data),
  updateVideo:     (id, body)        => api.put(`${base}/videos/${id}`, body).then((r) => r.data),
  deleteVideo:     (id)              => api.delete(`${base}/videos/${id}`).then((r) => r.data),
  importSubtitles: (id, body)        => api.post(`${base}/videos/${id}/subtitles`, body).then((r) => r.data),
  saveSegments:    (id, segments)    => api.put(`${base}/videos/${id}/segments`, { segments }).then((r) => r.data),
  search:          (params)          => api.get(`${base}/search`, { params }).then((r) => r.data),
  coverage:        (words, lang)     => api.post(`${base}/coverage`, { words, lang }).then((r) => r.data),
  uploadVideo:     (file, onProgress) => {
    const data = new FormData();
    data.append('file', file);
    return api.post('/media/upload', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
    }).then((r) => r.data);
  },
};

export const pipelineApi = {
  status: () => api.get('/admin/clips/pipeline/status').then((r) => r.data),
  setConfig: (cfg) => api.put('/admin/clips/pipeline/config', cfg).then((r) => r.data),
  run: (body) => api.post('/admin/clips/pipeline/run', body).then((r) => r.data),
  stop: (body) => api.post('/admin/clips/pipeline/stop', body).then((r) => r.data),
  logs: (params) => api.get('/admin/clips/pipeline/logs', { params }).then((r) => r.data),
  prune: (body) => api.post('/admin/clips/pipeline/prune', body).then((r) => r.data),
};

/** Absolute URL for an uploaded /media/… file (API host, not the admin host). */
export function mediaUrl(path) {
  if (!path || /^https?:\/\//.test(path)) return path;
  return new URL(api.defaults.baseURL).origin + path;
}

// Languages offered when tagging a video. Codes match the API (services/clips/text.js).
export const CLIP_LANGUAGES = [
  ['zh', 'Chinese (Mandarin)'], ['ar', 'Arabic'], ['en', 'English'], ['es', 'Spanish'],
  ['tr', 'Turkish'], ['fr', 'French'], ['de', 'German'], ['it', 'Italian'], ['pt', 'Portuguese'],
  ['ru', 'Russian'], ['ja', 'Japanese'], ['ko', 'Korean'], ['fa', 'Persian'], ['ku', 'Kurdish'],
  ['ur', 'Urdu'], ['hi', 'Hindi'], ['he', 'Hebrew'], ['nl', 'Dutch'], ['el', 'Greek'],
  ['id', 'Indonesian'], ['th', 'Thai'], ['vi', 'Vietnamese'], ['pl', 'Polish'], ['uk', 'Ukrainian'],
];
export const langName = (code) => adminText(CLIP_LANGUAGES.find(([c]) => c === code)?.[1] || code);
export const RTL_LANGS = new Set(['ar', 'fa', 'ur', 'he', 'ku']);

export const RIGHTS = [
  ['own', 'Our own video'],
  ['permission', 'Creator gave permission'],
  ['cc', 'Creative Commons licence'],
  ['other', 'Other (explain in note)'],
];

/** 83456 → "1:23.456" */
export function fmtMs(ms) {
  const n = Math.max(0, Math.round(Number(ms) || 0));
  const m = Math.floor(n / 60000);
  const s = Math.floor((n % 60000) / 1000);
  return `${m}:${String(s).padStart(2, '0')}.${String(n % 1000).padStart(3, '0')}`;
}

/** "1:23.456" | "83.4" | "01:02:03,5" → ms (NaN if unreadable) */
export function parseMs(input) {
  const s = String(input || '').trim().replace(',', '.');
  if (!s) return NaN;
  const parts = s.split(':').map(Number);
  if (parts.some((p) => Number.isNaN(p))) return NaN;
  const secs = parts.reduce((acc, p) => acc * 60 + p, 0);
  return Math.round(secs * 1000);
}
