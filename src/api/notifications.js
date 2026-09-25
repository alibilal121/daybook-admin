import api from './client';

const base = '/notifications';

export const listNotifications = (params = {}) =>
  api.get(base, { params }).then(r => r.data);

export const unreadCount = () =>
  api.get(`${base}/unread-count`).then(r => r.data?.count || 0);

export const markRead = (id) =>
  api.post(`${base}/${id}/read`, {}).then(r => r.data);

export const markAllRead = () =>
  api.post(`${base}/read-all`, {}).then(r => r.data);
