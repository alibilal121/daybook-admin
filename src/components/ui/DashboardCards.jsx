import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import { adminText, useAdminText } from '../../i18n/adminText';

export function HeroCard({ to, icon: Icon, label, value, sub }) {
  useAdminText();

  return (
    <Link to={to} className="md:col-span-2 md:row-span-2 block group">
      <div className="h-full min-h-[180px] rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-700 p-6 text-white transition-transform group-hover:scale-[1.01] shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <span className="text-[11px] font-semibold uppercase tracking-widest text-emerald-50/90">
            {adminText(label)}
          </span>
          {Icon && <Icon size={20} strokeWidth={1.75} className="text-emerald-50/70" />}
        </div>
        <div className="text-5xl font-bold tracking-tight tabular-nums leading-none">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {sub && (
          <div className="text-xs text-emerald-50/80 mt-4 leading-relaxed">
            {adminText(sub)}
          </div>
        )}
      </div>
    </Link>
  );
}

export function SmallCard({ to, icon: Icon, label, value }) {
  useAdminText();

  const inner = (
    <div className="h-full bg-white rounded-xl border border-zinc-200 p-4 flex flex-col justify-between hover:border-zinc-300 transition-colors group">
      <div className="flex items-start justify-between mb-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          {adminText(label)}
        </span>
        {Icon && <Icon size={16} strokeWidth={1.75} className="text-zinc-300 group-hover:text-zinc-400 transition-colors" />}
      </div>
      <div className="text-[26px] font-bold tracking-tight text-zinc-900 tabular-nums leading-none">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
    </div>
  );
  return to
    ? <Link to={to} className="md:col-span-2 block">{inner}</Link>
    : <div className="md:col-span-2">{inner}</div>;
}

export function MiniCard({ to, icon: Icon, label, value }) {
  useAdminText();

  const inner = (
    <div className="bg-white rounded-xl border border-zinc-200 px-4 py-3 flex items-center gap-3 hover:border-zinc-300 transition-colors">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500">
        <Icon size={16} strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 truncate">
          {adminText(label)}
        </div>
        <div className="text-lg font-bold tabular-nums text-zinc-900 leading-tight">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
      </div>
    </div>
  );
  return to ? <Link to={to} className="block">{inner}</Link> : inner;
}

export function QuickLink({ icon: Icon, labelKey, label, to }) {
  useAdminText();

  const { t } = useLocale();
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 transition-colors hover:border-zinc-300 hover:bg-zinc-50/50"
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500 group-hover:bg-zinc-100 group-hover:text-zinc-700 transition-colors">
        <Icon size={15} strokeWidth={1.75} />
      </div>
      <span className="text-sm font-medium text-zinc-700 group-hover:text-zinc-900 truncate">
        {label || t(labelKey)}
      </span>
    </Link>
  );
}
