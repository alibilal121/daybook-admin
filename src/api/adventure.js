import api from './client';
const base = '/admin/adventure';

export const adventureApi = {
  // Locations
  listLocations:   () => api.get(`${base}/locations`).then(r => r.data),
  getLocation:     (id) => api.get(`${base}/locations/${id}`).then(r => r.data),
  createLocation:  (body) => api.post(`${base}/locations`, body).then(r => r.data),
  updateLocation:  (id, body) => api.put(`${base}/locations/${id}`, body).then(r => r.data),
  deleteLocation:  (id) => api.delete(`${base}/locations/${id}`).then(r => r.data),

  // Hotspots
  addHotspot:      (locId, body) => api.post(`${base}/locations/${locId}/hotspots`, body).then(r => r.data),
  removeHotspot:   (id) => api.delete(`${base}/hotspots/${id}`).then(r => r.data),

  // Avatars — Bases
  listBases:          () => api.get(`${base}/avatar-bases`).then(r => r.data),
  listBasesAdmin:     () => api.get(`${base}/avatar-bases`).then(r => r.data),
  getBase:            (id) => api.get(`${base}/avatar-bases/${id}`).then(r => r.data),
  createBase:         (body) => api.post(`${base}/avatar-bases`, body).then(r => r.data),
  updateBase:         (id, body) => api.put(`${base}/avatar-bases/${id}`, body).then(r => r.data),
  deleteBase:         (id) => api.delete(`${base}/avatar-bases/${id}`).then(r => r.data),
  togglePublishBase:  (id) => api.post(`${base}/avatar-bases/${id}/toggle-publish`).then(r => r.data),
  reorderBases:       (order) => api.post(`${base}/avatar-bases/reorder`, { order }).then(r => r.data),

  // Avatars — Cosmetics
  listCosmetics:          () => api.get(`${base}/avatar-cosmetics`).then(r => r.data),
  listCosmeticsAdmin:     () => api.get(`${base}/avatar-cosmetics`).then(r => r.data),
  getCosmetic:            (id) => api.get(`${base}/avatar-cosmetics/${id}`).then(r => r.data),
  createCosmetic:         (body) => api.post(`${base}/avatar-cosmetics`, body).then(r => r.data),
  updateCosmetic:         (id, body) => api.put(`${base}/avatar-cosmetics/${id}`, body).then(r => r.data),
  deleteCosmetic:         (id) => api.delete(`${base}/avatar-cosmetics/${id}`).then(r => r.data),
  togglePublishCosmetic:  (id) => api.post(`${base}/avatar-cosmetics/${id}/toggle-publish`).then(r => r.data),
  reorderCosmetics:       (order) => api.post(`${base}/avatar-cosmetics/reorder`, { order }).then(r => r.data),

  // Quests CRUD
  listQuests:   () => api.get(`${base}/quests`).then(r => r.data),
  getQuest:     (id) => api.get(`${base}/quests/${id}`).then(r => r.data),
  createQuest:  (body) => api.post(`${base}/quests`, body).then(r => r.data),
  updateQuest:  (id, body) => api.put(`${base}/quests/${id}`, body).then(r => r.data),
  deleteQuest:  (id) => api.delete(`${base}/quests/${id}`).then(r => r.data),

  // Analytics
  analyticsOverview:   () => api.get(`${base}/analytics/overview`).then(r => r.data),
  analyticsFunnel:     () => api.get(`${base}/analytics/funnel`).then(r => r.data),
  analyticsLocations:  () => api.get(`${base}/analytics/locations`).then(r => r.data),
  analyticsQuests:     () => api.get(`${base}/analytics/quests`).then(r => r.data),
  analyticsGems:       () => api.get(`${base}/analytics/gems`).then(r => r.data),
  analyticsDaily:      (days = 30) => api.get(`${base}/analytics/daily`, { params: { days } }).then(r => r.data),
  analyticsTopPlayers: (limit = 20) => api.get(`${base}/analytics/top-players`, { params: { limit } }).then(r => r.data),
};
