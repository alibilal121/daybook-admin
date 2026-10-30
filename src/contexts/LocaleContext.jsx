import localKeys from '../i18n/admin-keys.json';
import { translateAdminText } from '../i18n/translateAdminText';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/client';

const Ctx = createContext(null);
const STORAGE_KEY = 'admin_lang';

export function LocaleProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem(STORAGE_KEY) || 'en');
  const [strings, setStrings] = useState({});
  const [stringsLang, setStringsLang] = useState(null);
  const [loaded, setLoaded] = useState(false);

  // Fetch translations for current lang (no auth needed on i18n endpoint)
  useEffect(() => {
    let alive = true;
    fetch(`https://realtime.erydu.com/api/i18n/translations/${lang}`)
      .then((r) => r.json())
      .then((d) => { if (alive) { setStrings(d || {}); setStringsLang(lang); setLoaded(true); } })
      .catch(() => { if (alive) { setStrings({}); setStringsLang(lang); setLoaded(true); } });
    return () => { alive = false; };
  }, [lang]);

  const setLang = useCallback((next) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  }, []);

  const isRtl = lang === 'ar' || lang === 'ku';

  // Apply direction to <html>
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [lang, isRtl]);

  // t('key') with {n} / {name} interpolation
  const t = useCallback((key, vars) => {
    let out = (stringsLang === lang ? strings[key] : null) || localKeys[lang]?.[key] || localKeys.en[key] || key;
    if (lang === 'ar' && out !== key) out = translateAdminText(out, lang);
    if (typeof out === 'string') out=out.replace(/\bdaybook\b/gi, lang==='ar'?'اريدو':'Erydu').replace(/دايبوك|داي بوك|إيريدو|إريدو/g,'اريدو');
    if (vars && typeof out === 'string') {
      for (const [k, v] of Object.entries(vars)) {
        out = out.replaceAll(`{${k}}`, String(v));
      }
    }
    return out;
  }, [strings, stringsLang, lang]);

  return (
    <Ctx.Provider value={{ lang, setLang, t, isRtl, locale: lang, loaded }}>
      {children}
    </Ctx.Provider>
  );
}

export const useLocale = () => useContext(Ctx) || { t: (k) => k, lang: 'en', isRtl: false, locale: 'en' };
