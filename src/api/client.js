import axios from 'axios';

const api = axios.create({
  baseURL: 'https://realtime.erydu.com/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  // Content localization — API picks *_ar columns when x-lang=ar
  const lang = localStorage.getItem('admin_lang') || 'en';
  config.headers['x-lang'] = lang === 'ar' ? 'ar' : 'en';
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401) {
      localStorage.removeItem('admin_token');
      window.location.href = `${import.meta.env.BASE_URL}#/login`;
    }

    if (status === 403 && data?.requires_2fa) {
      // Notify the app to show the 2FA modal
      window.dispatchEvent(new CustomEvent('admin:requires-2fa'));
    }

    return Promise.reject(error);
  }
);

export default api;
