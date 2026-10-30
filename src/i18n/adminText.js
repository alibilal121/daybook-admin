import { useLocale } from '../contexts/LocaleContext';
import { translateAdminText } from './translateAdminText';
export function adminText(value) {
  let lang = 'en';
  try { lang = localStorage.getItem('admin_lang') || 'en'; } catch {}
  return translateAdminText(value, lang);
}
export function useAdminText() {
  const { lang } = useLocale();
  return value => translateAdminText(value, lang);
}
