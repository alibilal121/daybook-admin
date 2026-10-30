import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../../contexts/LocaleContext';
import api from '../../../api/client';

// Global cache — fetch once per session
let LANGS_CACHE = null;

export function useLanguages() {
  const [langs, setLangs] = useState(LANGS_CACHE || []);
  useEffect(() => {
    if (LANGS_CACHE) return;
    api.get('/admin/i18n/stats')
      .then(r => {
        const list = (r.data?.languages || [])
          .filter(l => l.isActive !== false)
          .map(l => ({ code: l.code, flag: l.flag || '🌐', name: l.name || l.code }));
        LANGS_CACHE = list;
        setLangs(list);
      })
      .catch(() => {});
  }, []);
  return langs;
}

/**
 * Renders one input per active language.
 * value = { en: '...', ar: '...', ku: '...' }
 * onChange(next) => void
 */
export default function TranslationsField({ label, fieldKey, value = {}, onChange, multiline = false }) {
  useAdminText();

  const { t } = useLocale();
  const langs = useLanguages();
  const v = value || {};

  const set = (code, text) => {
    onChange({ ...v, [code]: text });
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-bold mb-2 text-ink">{adminText(label)}</label>
      <div className="space-y-2">
        {langs.length === 0 && (
          <div className="text-xs text-slate">{adminText("Loading languages…")}</div>
        )}
        {langs.map(l => (
          <div key={l.code} className="flex items-center gap-2">
            <div className="w-16 text-xs font-bold text-slate uppercase flex items-center gap-1">
              <span>{l.flag}</span>
              <span>{l.code}</span>
            </div>
            {multiline ? (
              <textarea
                value={v[l.code] ?? ''}
                onChange={(e) => set(l.code, e.target.value)}
                dir={l.code === 'ar' || l.code === 'ku' ? 'rtl' : 'ltr'}
                className="flex-1 px-3 py-2 rounded-xl border border-line text-sm"
                rows={3}
              />
            ) : (
              <input
                type="text"
                value={v[l.code] ?? ''}
                onChange={(e) => set(l.code, e.target.value)}
                dir={l.code === 'ar' || l.code === 'ku' ? 'rtl' : 'ltr'}
                className="flex-1 h-10 px-3 rounded-xl border border-line text-sm"
              />
            )}
          </div>
        ))}
      </div>
      <div className="text-[10px] text-zinc-400 mt-1">{t('admin.auto.key')}<code>school.{fieldKey}</code>{adminText(" — edits here save to the translation system ")}</div>
    </div>
  );
}
