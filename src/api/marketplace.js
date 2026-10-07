import api from './client';

const base = '/admin/marketplace';

export const getPending = () => api.get(`${base}/pending`).then(r => r.data);
export const getBooks = (params = {}) => api.get(`${base}/books`, { params }).then(r => r.data);
export const getBookFull = (id) => api.get(`${base}/books/${id}/full`).then(r => r.data);
export const verifyBook = (id) => api.get(`${base}/books/${id}/verify`).then(r => r.data);
export const approveBook = (id, body = {}) => api.post(`${base}/books/${id}/approve`, body).then(r => r.data);
export const rejectBook = (id, reason) => api.post(`${base}/books/${id}/reject`, { reason }).then(r => r.data);
export const getCreators = () => api.get(`${base}/creators`).then(r => r.data);
export const verifyCreator = (id) => api.post(`${base}/creators/${id}/verify`).then(r => r.data);
export const getEarnings = () => api.get(`${base}/earnings`).then(r => r.data);
export const markPaid = (earning_ids, reference) => api.post(`${base}/payouts/mark-paid`, { earning_ids, reference }).then(r => r.data);
export const getSettings = () => api.get(`${base}/settings`).then(r => r.data);
export const updateSettings = (d) => api.put(`${base}/settings`, d).then(r => r.data);

// ── Creator (teacher / developer) scope ─────────────────────────────
export const getMyBooks = () => api.get(`${base}/my-books`).then(r => r.data);
export const createMyBook = (data) => api.post(`${base}/books`, data).then(r => r.data);
export const updateMyBook = (id, data) => api.put(`${base}/books/${id}`, data).then(r => r.data);
export const submitMyBook = (id) => api.post(`${base}/books/${id}/submit`).then(r => r.data);

// ── Creator profile ────────────────────────────────────────────────
export const getMyProfile = () => api.get('/marketplace/creator/profile').then(r => r.data);
export const updateMyProfile = (d) => api.put('/marketplace/creator/profile', d).then(r => r.data);

// ── Creator analytics ─────────────────────────────────────────────
export const getAnalyticsOverview = () =>
  api.get('/marketplace/creator/analytics/overview').then(r => r.data);
export const getAnalyticsTimeseries = (days = 30) =>
  api.get('/marketplace/creator/analytics/timeseries', { params: { days } }).then(r => r.data);
export const getAnalyticsBooks = () =>
  api.get('/marketplace/creator/analytics/books').then(r => r.data);
export const getBookAnalytics = (id, days = 30) =>
  api.get(`/marketplace/creator/analytics/books/${id}`, { params: { days } }).then(r => r.data);

// ── M5: admin ops ─────────────────────────────────────────────────
export const getAdminFeatured   = () => api.get('/admin/marketplace/featured').then(r => r.data);
export const featureBook        = (id, body) => api.post(`/admin/marketplace/books/${id}/feature`, body).then(r => r.data);
export const reorderFeatured    = (order) => api.post('/admin/marketplace/featured/reorder', { order }).then(r => r.data);

export const getAdminOrders     = (params = {}) => api.get('/admin/marketplace/orders', { params }).then(r => r.data);
export const refundOrder        = (orderId, reason) => api.post(`/admin/marketplace/orders/${orderId}/refund`, { reason }).then(r => r.data);
export const getRefundLog       = () => api.get('/admin/marketplace/refunds').then(r => r.data);

export const getRevenueReport   = (params = {}) => api.get('/admin/marketplace/reports/revenue', { params }).then(r => r.data);
export const getTopCreators     = (params = {}) => api.get('/admin/marketplace/reports/top-creators', { params }).then(r => r.data);

export const suspendCreator     = (id, reason) => api.post(`/admin/marketplace/creators/${id}/suspend`, { reason }).then(r => r.data);
export const unsuspendCreator   = (id) => api.post(`/admin/marketplace/creators/${id}/unsuspend`, {}).then(r => r.data);

// ── Teacher applications ──────────────────────────────────────────
export const getApplications       = (params = {}) => api.get('/admin/marketplace/applications', { params }).then(r => r.data);
export const getApplication        = (id) => api.get(`/admin/marketplace/applications/${id}`).then(r => r.data);
export const approveApplication    = (id) => api.post(`/admin/marketplace/applications/${id}/approve`, {}).then(r => r.data);
export const rejectApplication     = (id, reason) => api.post(`/admin/marketplace/applications/${id}/reject`, { reason }).then(r => r.data);
export const getApplicationStats   = () => api.get('/admin/marketplace/applications/stats').then(r => r.data);

// ── Media URL resolver (same logic as storefront) ──
const API_ORIGIN = 'https://realtime.erydu.com';
export function mediaUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  // Apache serves /media/* directly from realtime.erydu.com/media/
  if (url.startsWith('/media/')) return API_ORIGIN + url;
  if (url.startsWith('/api/')) return API_ORIGIN + url;
  return API_ORIGIN + (url.startsWith('/') ? '' : '/') + url;
}


// ── Stripe Connect ────────────────────────────────────────────────
export const getConnectStatus   = () => api.get('/marketplace/creator/stripe/status').then(r => r.data);
export const startConnect       = (country = 'IQ') => api.post('/marketplace/creator/stripe/onboard', { country }).then(r => r.data);
export const getConnectDashLink = () => api.post('/marketplace/creator/stripe/dashboard-link', {}).then(r => r.data);


// ── Coupons (creator scope) ────────────────────────────────────────
export const getMyCoupons    = () => api.get('/marketplace/creator/coupons').then(r => r.data);
export const createCoupon    = (data) => api.post('/marketplace/creator/coupons', data).then(r => r.data);
export const updateCoupon    = (id, data) => api.put(`/marketplace/creator/coupons/${id}`, data).then(r => r.data);
export const deleteCoupon    = (id) => api.delete(`/marketplace/creator/coupons/${id}`).then(r => r.data);


// ── Bundles (creator scope) ────────────────────────────────────────
export const getMyBundles    = () => api.get('/marketplace/creator/bundles').then(r => r.data);
export const createBundle    = (data) => api.post('/marketplace/creator/bundles', data).then(r => r.data);
export const updateBundle    = (id, data) => api.put(`/marketplace/creator/bundles/${id}`, data).then(r => r.data);
export const deleteBundle    = (id) => api.delete(`/marketplace/creator/bundles/${id}`).then(r => r.data);
export const getBundleFull   = (id) => api.get(`/marketplace/bundles/${id}`).then(r => r.data);


// ── Storefront hero settings ────────────────────────────────────────
export const getStorefrontSettings = () => api.get('/admin/marketplace/settings/storefront').then(r => r.data);
export const updateStorefrontSettings = (d) => api.put('/admin/marketplace/settings/storefront', d).then(r => r.data);

// ── Free-book library tool ──────────────────────────────────────────
export const getLibraryBooks = () => api.get(`${base}/library/books`).then(r => r.data);
export const updateLibraryBook = (id, d) => api.patch(`${base}/library/books/${id}`, d).then(r => r.data);
export const searchGutenberg = (params) => api.get(`${base}/library/search`, { params, timeout: 90000 }).then(r => r.data);
export const lookupAudio = (params) => api.get(`${base}/library/audio-lookup`, { params, timeout: 90000 }).then(r => r.data);
export const importGutenberg = (ids, language) => api.post(`${base}/library/import`, { ids, language }).then(r => r.data);
export const importAudio = (bookId) => api.post(`${base}/library/audio`, { bookId }).then(r => r.data);
export const getLibraryJob = (id) => api.get(`${base}/library/jobs/${id}`).then(r => r.data);
