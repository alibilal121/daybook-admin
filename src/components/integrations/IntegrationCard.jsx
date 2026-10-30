import { adminText, useAdminText } from "../../i18n/adminText";
import { Check, X, AlertTriangle } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';

export function IntegrationHeader({ title, description, enabled, onToggle, saving, onSave }) {
  useAdminText();

  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">{title}</h1>
        <p className="mt-1 text-sm text-zinc-500">{adminText(description)}</p>
      </div>
      <div className="flex items-center gap-3">
        {onToggle && (
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <span className={`text-xs font-medium ${enabled ? 'text-emerald-700' : 'text-zinc-500'}`}>
              {enabled ? adminText('Enabled') : adminText('Disabled')}
            </span>
            <input
              type="checkbox"
              checked={!!enabled}
              onChange={(e) => onToggle(e.target.checked)}
              className="h-5 w-5 cursor-pointer accent-emerald-600"
            />
          </label>
        )}
        {onSave && (
          <button
            onClick={onSave}
            disabled={saving}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            {saving ? adminText('Saving…') : adminText('Save changes')}
          </button>
        )}
      </div>
    </div>
  );
}

export function SettingsSection({ title, children }) {
  useAdminText();

  return (
    <div className="mb-6 rounded-xl border border-zinc-200 bg-white p-5">
      {title && <h2 className="mb-4 text-sm font-semibold text-zinc-900">{title}</h2>}
      {children}
    </div>
  );
}

export function Field({ label, hint, children }) {
  useAdminText();

  return (
    <div>
      <label className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-700">
        <span>{adminText(label)}</span>
        {hint && <span className="text-[10px] font-normal text-zinc-400">{adminText(hint)}</span>}
      </label>
      {children}
    </div>
  );
}

export function Input(props) {
  useAdminText();

  return (
    <input
      {...props}
      className={`h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 ${props.className || ''}`}
    />
  );
}

export function StatusPill({ enabled, configured }) {
  useAdminText();

  const { t } = useLocale();
  if (!configured) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-200">
        <AlertTriangle className="h-3 w-3" />{t('admin.auto.not_configured')}</span>
    );
  }
  if (!enabled) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-200">
        <X className="h-3 w-3" />{t('admin.auto.disabled')}</span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
      <Check className="h-3 w-3" />{adminText(" Active ")}</span>
  );
}
