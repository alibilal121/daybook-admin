import {cookieMode,sessionReady,csrfToken} from '../browserSession';
import axios from 'axios';

const api = axios.create({
  baseURL: 'https://realtime.erydu.com/api',
});

api.interceptors.request.use(async (config) => {
  if(cookieMode){
    await sessionReady;
    config.withCredentials=true;
    config.headers['x-erydu-client']='admin';
    if(!['get','head','options'].includes((config.method||'get').toLowerCase()))config.headers['x-erydu-csrf']=await csrfToken();
  }

  const token = localStorage.getItem('admin_token');
  if (token && !cookieMode) config.headers.Authorization = `Bearer ${token}`;
  if(cookieMode)delete config.headers.Authorization;
  // Content localization — API picks *_ar columns when x-lang=ar
  const lang = localStorage.getItem('admin_lang') || 'en';
  config.headers['x-lang'] = lang === 'ar' ? 'ar' : 'en';
  return config;
});

api.interceptors.response.use(
  (response) => {if(response.data?.token?.startsWith?.('cookie-session:'))localStorage.removeItem('erydu:logout-pending:admin');return response;},
  (error) => {
    if(cookieMode && error.response?.data?.code==='CSRF_INVALID' && !error.config?._csrfRetried){
      const config=error.config;config._csrfRetried=true;
      return csrfToken(true).then(()=>api(config));
    }

    const status = error.response?.status;
    const data = error.response?.data;

    if (status === 401 && data?.code !== 'WRONG_PASSWORD') {
      localStorage.removeItem('admin_token');
      window.location.href = `${import.meta.env.BASE_URL}#/login`;
    }

    if (status === 403 && (data?.requires_2fa || data?.requires_2fa_setup)) {
      // Notify the app to show the 2FA modal
      window.dispatchEvent(new CustomEvent('admin:requires-2fa'));
    }

    return Promise.reject(error);
  }
);

export default api;
