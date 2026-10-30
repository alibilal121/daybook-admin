import { adminText, useAdminText } from "../../i18n/adminText";
import { Save, Loader2, Check, AlertTriangle } from 'lucide-react';
import { useLocale } from '../../contexts/LocaleContext';

export default function StudioHeader({
  breadcrumb = [],
  dirty = false,
  saving = false,
  lastSaved = null,
  onSave,
}) {
  useAdminText();

  const { t } = useLocale();

  if (breadcrumb.length === 0) return null;

  return (
    <header className="flex items-center gap-3 px-6 h-11 border-b border-zinc-200 bg-white shrink-0">
      <div className="flex items-center gap-2 text-sm min-w-0">
        {breadcrumb.map((crumb, i) => (
          <span key={i} className="flex items-center gap-2 min-w-0">
            {i > 0 && <span className="text-zinc-300">/</span>}
            {crumb.onClick ? (
              <button
                onClick={crumb.onClick}
                className="text-zinc-500 hover:text-zinc-800 truncate text-xs"
              >
                {adminText(crumb.label)}
              </button>
            ) : (
              <span className="text-zinc-800 font-medium truncate text-xs">
                {adminText(crumb.label)}
              </span>
            )}
          </span>
        ))}
      </div>

      <div className="flex-1" />

      <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
        {saving ? (
          <><Loader2 size={11} className="animate-spin" /> {t('admin.studio.saving')}</>
        ) : dirty ? (
          <><AlertTriangle size={11} className="text-amber-500" /> {t('admin.studio.unsaved')}</>
        ) : lastSaved ? (
          <><Check size={11} className="text-emerald-500" /> {t('admin.studio.saved')} {lastSaved.toLocaleTimeString()}</>
        ) : null}
      </div>

      {onSave && (
        <button
          onClick={onSave}
          disabled={!dirty || saving}
          className="inline-flex items-center gap-1.5 px-3 h-7 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
          title={adminText("Ctrl/Cmd + S")}
        >
          {saving ? <Loader2 size={11} className="animate-spin" /> : <Save size={11} />}
          {saving ? t('admin.studio.saving') : t('admin.studio.save')}
        </button>
      )}
    </header>
  );
}
