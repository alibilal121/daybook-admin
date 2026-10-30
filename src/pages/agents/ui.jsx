import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CopyButton({ text, label = 'Copy', className = '' }) {
  useAdminText();

  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      }
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    } catch { /* clipboard blocked */ }
  };
  return (
    <button
      type="button"
      onClick={copy}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium hover:bg-stone-50 ${className}`}
    >
      {actionLabel(done ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />)}
      {actionLabel(done ? adminText('Copied') : label)}
    </button>
  );
}

export function Bar({ value, max, color = '#0f766e', over = false, label }) {
  useAdminText();

  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (
    <div className="flex items-center gap-2" title={adminText(label)}>
      <div className="h-2 w-20 rounded-full bg-stone-200 overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: over ? '#dc2626' : color }} />
      </div>
      <span className={`text-xs tabular-nums ${over ? 'text-red-600 font-semibold' : 'text-slate'}`}>{label || `${value}/${max}`}</span>
    </div>
  );
}

const TONES = {
  gray: 'bg-stone-100 text-stone-700 border-stone-200',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  red: 'bg-red-50 text-red-700 border-red-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
};
export function Chip({ children, tone = 'gray', title }) {
  useAdminText();

  return <span title={adminText(title)} className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>;
}

export function Empty({ children }) {
  useAdminText();

  return <div className="rounded-xl border border-dashed border-line bg-white p-8 text-center text-slate text-sm">{children}</div>;
}
