import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../api/client';

export default function TranslationManager() {
  useAdminText();

  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [autoTranslating, setAutoTranslating] = useState(null);
  const [showNewLang, setShowNewLang] = useState(false);
  const [newLang, setNewLang] = useState({
    code: '',
    name: '',
    nativeName: '',
    flag: '🌐',
    direction: 'ltr',
    orderNumber: 99,
  });
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/i18n/stats');
      setStats(res.data);
    } catch {
      toast.error(adminText('Failed to load'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newLang.code.trim() || !newLang.name.trim() || !newLang.nativeName.trim()) {
      return toast.error(adminText('Code, name, and native name required'));
    }
    try {
      await api.post('/admin/i18n/languages', newLang);
      toast.success(adminText(`Language "${newLang.name}" created`));
      setShowNewLang(false);
      setNewLang({
        code: '', name: '', nativeName: '', flag: '🌐',
        direction: 'ltr', orderNumber: 99,
      });
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to create'));
    }
  };

  const handleDelete = async (code) => {
    if (!confirm(adminText(`Delete language "${code}" and ALL its translations?`))) return;
    try {
      await api.delete(`/admin/i18n/languages/${code}`);
      toast.success(adminText('Deleted'));
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to delete'));
    }
  };

  const handleToggleActive = async (lang) => {
    try {
      await api.put(`/admin/i18n/languages/${lang.code}`, {
        isActive: !lang.isActive,
      });
      load();
    } catch {
      toast.error(adminText('Failed'));
    }
  };


  const handleAutoTranslate = async (code) => {
    if (code === 'en') return toast.error(adminText('English is the source language'));
    if (!confirm(adminText(`Auto-translate all missing keys into ${code.toUpperCase()}?\nExisting translations will be kept unless you click OK twice.`))) return;
    const overwrite = confirm(adminText('Overwrite existing translations too?'));
    setAutoTranslating(code);
    try {
      const res = await api.post(`/admin/i18n/languages/${code}/auto-translate`, { overwrite });
      toast.success(adminText(`Translated ${res.data.translated} · Skipped ${res.data.skipped} · Failed ${res.data.failed}`));
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Auto-translate failed'));
    } finally {
      setAutoTranslating(null);
    }
  };

  if (loading || !stats) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink">{headingLabel(adminText("🌍 Translation Manager"))}</PageTitle>
          <p className="text-sm text-slate">
            {stats.totalKeys}{adminText(" keys across ")}{stats.languages.length}{adminText(" languages. ")}</p>
        </div>
        <button
          onClick={() => setShowNewLang(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
        >{actionLabel(adminText(" + New Language "))}</button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.languages.map((lang) => (
          <div
            key={lang.code}
            className="bg-white rounded-2xl border border-line p-5 border border-line"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="text-4xl">{lang.flag}</div>
                <div>
                  <div className="font-bold text-lg text-ink">
                    {lang.nativeName}
                  </div>
                  <div className="text-xs text-slate">
                    {lang.name} · {lang.code} · {lang.direction.toUpperCase()}
                  </div>
                </div>
              </div>
              {lang.code !== 'en' && (
                <button
                  onClick={() => handleDelete(lang.code)}
                  className="text-xs text-rose-600 hover:text-rose-800"
                >{actionLabel(adminText(" Delete "))}</button>
              )}
            </div>

            <div className="mb-4">
              <div className="flex justify-between text-xs text-slate mb-1">
                <span>
                  {lang.keyCount} / {stats.totalKeys}{adminText(" keys ")}</span>
                <span
                  className={
                    lang.completeness === 100
                      ? 'text-green-600 font-semibold'
                      : lang.completeness > 50
                      ? 'text-amber-600 font-semibold'
                      : 'text-rose-600 font-semibold'
                  }
                >
                  {lang.completeness}%
                </span>
              </div>
              <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    lang.completeness === 100
                      ? 'bg-green-500'
                      : lang.completeness > 50
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${lang.completeness}%` }}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex gap-2 flex-1">
                <Link
                  to={`/i18n/languages/${lang.code}`}
                  className="flex-1 text-center bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm font-semibold"
                >{t('admin.auto.edit_keys')}</Link>
                {lang.code !== 'en' && (
                  <button
                    onClick={() => handleAutoTranslate(lang.code)}
                    disabled={autoTranslating === lang.code}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-2 rounded-lg text-sm font-semibold disabled:opacity-50 whitespace-nowrap"
                    title={adminText(t('admin.auto.auto_translate_all_missing_keys'))}
                  >
                    {actionLabel(autoTranslating === lang.code ? adminText('Translating…') : adminText('✨ Auto-translate'))}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* New language modal */}
      {showNewLang && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-line-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">{t('admin.translationManager.addLanguage')}</h3>
            <form onSubmit={handleCreate} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder={adminText(t('admin.auto.code_e_g_fr'))}
                  value={newLang.code}
                  onChange={(e) =>
                    setNewLang({ ...newLang, code: e.target.value.toLowerCase() })
                  }
                  maxLength={5}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-sm"
                />
                <input
                  placeholder={adminText(t('admin.auto.flag_emoji'))}
                  value={newLang.flag}
                  onChange={(e) =>
                    setNewLang({ ...newLang, flag: e.target.value })
                  }
                  maxLength={4}
                  className="w-full px-3 py-2 border rounded-lg text-center text-xl"
                />
              </div>
              <input
                placeholder={adminText(t('admin.auto.name_e_g_french'))}
                value={newLang.name}
                onChange={(e) =>
                  setNewLang({ ...newLang, name: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <input
                placeholder={adminText("Native name (e.g. Français)")}
                value={newLang.nativeName}
                onChange={(e) =>
                  setNewLang({ ...newLang, nativeName: e.target.value })
                }
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <div>
                <label className="block text-xs font-medium text-slate mb-1">{t('admin.auto.text_direction')}</label>
                <div className="flex gap-2">
                  {[
                    { v: 'ltr', label: 'LTR (Left → Right)' },
                    { v: 'rtl', label: 'RTL (Right → Left)' },
                  ].map((d) => (
                    <button
                      key={d.v}
                      type="button"
                      onClick={() =>
                        setNewLang({ ...newLang, direction: d.v })
                      }
                      className={`flex-1 px-3 py-2 rounded-lg border-2 text-sm font-medium ${
                        newLang.direction === d.v
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white border-line'
                      }`}
                    >
                      {actionLabel(adminText(d.label))}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewLang(false)}
                  className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-slate-200 text-sm"
                >{actionLabel(adminText(" Cancel "))}</button>
                <button
                  type="submit"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm"
                >{actionLabel(t('admin.auto.create_language'))}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
