import { adminText, useAdminText } from "../../i18n/adminText";
import { useRef } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { renderRichText, wrapSelection, wrapLink, unwrapLink } from './richtext';

const btn = 'px-2 py-1 rounded text-xs font-semibold border border-zinc-200 bg-white hover:bg-zinc-50 disabled:opacity-40';

export default function RichText({ value, onChange, placeholder, rows = 3, size = 'md' }) {
  useAdminText();

  const { t } = useLocale();
  const ref = useRef(null);

  const getSelection = () => {
    const el = ref.current;
    if (!el) return { start: 0, end: 0 };
    return { start: el.selectionStart ?? 0, end: el.selectionEnd ?? 0 };
  };

  const setSelection = (start, end) => {
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(start, end);
    });
  };

  const wrap = (open, close) => {
    const { start, end } = getSelection();
    const r = wrapSelection(value || '', start, end, open, close);
    onChange(r.text);
    setSelection(r.selectStart, r.selectEnd);
  };

  const link = () => {
    const { start, end } = getSelection();
    const url = prompt(adminText('Paste or type the URL:'), 'https://');
    if (!url) return;
    const r = wrapLink(value || '', start, end, url);
    onChange(r.text);
    setSelection(r.selectStart, r.selectEnd);
  };

  const unlink = () => {
    const { start, end } = getSelection();
    const r = unwrapLink(value || '', start, end);
    if (!r) return;
    onChange(r.text);
    setSelection(r.selectStart, r.selectEnd);
  };

  const sizeCls =
    size === 'lg' ? 'text-lg font-semibold'
    : size === 'xl' ? 'text-2xl font-semibold'
    : 'text-sm';

  return (
    <div className="rounded-lg border border-zinc-200 overflow-hidden bg-white">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-2 py-1.5 border-b border-zinc-200 bg-zinc-50 flex-wrap">
        <button type="button" onClick={() => wrap('**')} className={btn} title={adminText("Bold (Ctrl+B)")}>
          <span className="font-bold">B</span>
        </button>
        <button type="button" onClick={() => wrap('*')} className={btn} title={adminText("Italic (Ctrl+I)")}>
          <span className="italic font-serif">I</span>
        </button>
        <button type="button" onClick={() => wrap('<u>', '</u>')} className={btn} title={adminText(t('admin.auto.underline'))}>
          <span className="underline">U</span>
        </button>
        <button type="button" onClick={() => wrap('`')} className={btn} title={adminText(t('admin.auto.code'))}>
          <span className="font-mono">&lt;/&gt;</span>
        </button>
        <div className="w-px h-5 bg-zinc-200 mx-1" />
        <button type="button" onClick={link} className={btn} title={adminText(t('admin.auto.insert_link'))}>{adminText(" 🔗 Link ")}</button>
        <button type="button" onClick={unlink} className={btn} title={adminText(t('admin.auto.remove_link'))}>{adminText(" ⛓ Unlink ")}</button>
        <div className="ml-auto text-[10px] text-zinc-400 hidden md:inline">{adminText(" [text](url) · **bold** · *italic* ")}</div>
      </div>

      {/* Textarea */}
      <textarea
        ref={ref}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={adminText(placeholder)}
        rows={rows}
        className={'w-full px-3 py-2 border-0 focus:outline-none resize-y ' + sizeCls}
      />

      {/* Live preview — shows only if formatting chars present */}
      {value && /(\*\*|\*|`|\[[^\]]+\]\(|<\/?u>)/.test(value) && (
        <div className="px-3 py-2 border-t border-zinc-100 bg-zinc-50/50 text-xs">
          <div className="text-[10px] uppercase tracking-wider text-zinc-400 mb-1">{t('admin.auto.preview')}</div>
          <div className="text-sm text-zinc-700">{renderRichText(value)}</div>
        </div>
      )}
    </div>
  );
}
