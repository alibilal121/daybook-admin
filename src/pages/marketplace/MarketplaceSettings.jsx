import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { getSettings, updateSettings } from '../../api/marketplace';
import { toast } from 'react-toastify';

export default function MarketplaceSettings() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings().then(setS).catch(() => toast.error(adminText('Failed to load')));
  }, []);

  const save = async () => {
    setSaving(true);
    try { await updateSettings(s); toast.success(adminText('Saved')); }
    catch (e) { toast.error(adminText(e.response?.data?.error || 'Failed')); }
    finally { setSaving(false); }
  };

  if (!s) return <div className="p-8 text-zinc-400">{adminText("Loading…")}</div>;

  const Field = ({ label, hint, children }) => (
    (useAdminText(), <div className="mb-5">
      <label className="block text-sm font-medium mb-1">{adminText(label)}</label>
      {children}
      {hint && <div className="text-xs text-zinc-500 mt-1">{adminText(hint)}</div>}
    </div>)
  );

  return (
    <div className="max-w-2xl">
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(t('admin.auto.marketplace_settings'))}</PageTitle>

      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <Field label={adminText("Default commission (%)")} hint={adminText("Percentage kept by the platform. Can be overridden per-book.")}>
          <input type="number" step="0.01" value={s.default_commission_pct}
            onChange={e => setS({ ...s, default_commission_pct: e.target.value })}
            className="w-full border rounded-lg px-3 py-2" />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label={adminText(t('admin.auto.min_price'))}>
            <input type="number" step="0.01" value={s.min_price}
              onChange={e => setS({ ...s, min_price: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" />
          </Field>
          <Field label={adminText(t('admin.auto.max_price'))}>
            <input type="number" step="0.01" value={s.max_price}
              onChange={e => setS({ ...s, max_price: e.target.value })}
              className="w-full border rounded-lg px-3 py-2" />
          </Field>
        </div>

        <Field label={adminText(t('admin.auto.currency'))}>
          <input value={s.currency} onChange={e => setS({ ...s, currency: e.target.value })}
            className="w-full border rounded-lg px-3 py-2" />
        </Field>

        <div className="flex items-center gap-3 mb-5">
          <input type="checkbox" checked={!!s.allow_free} onChange={e => setS({ ...s, allow_free: e.target.checked ? 1 : 0 })} id="allow_free" />
          <label htmlFor="allow_free" className="text-sm">{t('admin.auto.allow_free_books')}</label>
        </div>

        <div className="flex items-center gap-3 mb-5">
          <input type="checkbox" checked={!!s.require_verification} onChange={e => setS({ ...s, require_verification: e.target.checked ? 1 : 0 })} id="req_ver" />
          <label htmlFor="req_ver" className="text-sm">{t('admin.auto.require_creator_verification_before_publishing')}</label>
        </div>

        <button onClick={save} disabled={saving}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
          {actionLabel(saving ? adminText('Saving…') : adminText('Save settings'))}
        </button>
      </div>
    </div>
  );
}
