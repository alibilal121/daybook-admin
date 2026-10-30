import { adminText, useAdminText } from "../../i18n/adminText";
import { useMemo, useState } from 'react';
import { validateLessonJson } from './JsonPasteModal';

export default function LessonSourceModal({ content, onClose, onApply, ar }) {
  useAdminText();

  const [tab, setTab] = useState('json');
  const [copied, setCopied] = useState(false);
  const [draft, setDraft] = useState(() => JSON.stringify(content, null, 2));
  const [error, setError] = useState('');
  const mirror = content.blocks?.find(b => b.props?.pdfMirror)?.props?.pdfMirror;
  const layout = content.layout || {};
  const sources = useMemo(() => ({
    json: JSON.stringify(content, null, 2),
    html: mirror?.html || layout.html || '',
    css: mirror?.css || layout.css || '',
    js: mirror?.js || layout.js || layout.javascript || '',
  }), [content, mirror, layout]);
  const labels = { json: 'JSON' };
  const value = tab === 'json' ? draft : sources[tab];
  const apply = () => { try { const parsed = JSON.parse(draft); const errors = validateLessonJson(parsed); if (errors.length) { setError(adminText(errors.join(' · '))); return; } onApply(parsed); onClose(); } catch (e) { setError(adminText(e.message)); } };
  const copy = async () => { try { await navigator.clipboard.writeText(value); setCopied(true); } catch { setCopied(false); } };
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3" role="dialog" aria-modal="true" aria-labelledby="lesson-source-title" onClick={onClose}>
    <div className="flex max-h-[90vh] w-full max-w-5xl flex-col rounded-xl bg-white p-4 shadow-xl sm:p-5" onClick={e => e.stopPropagation()} dir={ar ? 'rtl' : 'ltr'}>
      <div className="flex items-start justify-between gap-4"><div><h2 id="lesson-source-title" className="text-lg font-semibold text-zinc-900">{ar ? 'بيانات الدرس (JSON)' : 'Lesson data (JSON)'}</h2>
        <p className="mt-1 text-sm text-zinc-600">{ar ? 'عدّل البيانات الحالية أو الصق بيانات JSON بديلة، ثم طبّق التغييرات.' : 'Edit the current data or paste replacement JSON, then apply your changes.'}</p></div>
        <button type="button" onClick={onClose} aria-label={adminText(ar ? 'إغلاق' : 'Close')} className="rounded px-2 py-1 text-xl text-zinc-600 hover:bg-zinc-100">×</button></div>
      <div className="my-4 flex flex-wrap items-center gap-2" role="tablist">{Object.keys(labels).map(k => <button key={k} type="button" role="tab" aria-selected={tab===k} onClick={() => {setTab(k);setCopied(false);}} className={'rounded-lg border px-3 py-2 text-sm ' + (tab===k ? 'border-zinc-900 bg-zinc-900 text-white' : 'border-zinc-200 text-zinc-700')}>{labels[k]}</button>)}
        <button type="button" onClick={copy} disabled={!value} className="ms-auto rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-700 disabled:opacity-40">{copied ? (ar ? 'تم النسخ' : adminText('Copied')) : (ar ? 'نسخ' : adminText('Copy'))}</button>
      </div>
      {value ? <textarea readOnly={tab !== 'json'} onChange={e => { setDraft(e.target.value); setError(adminText('')); }} aria-label={adminText(labels[tab] + ' source')} value={value} spellCheck={false} dir="ltr" className="min-h-[300px] w-full flex-1 resize-none rounded-lg bg-zinc-950 p-4 font-mono text-xs leading-6 text-zinc-100" /> : <div className="rounded-lg border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-600">{ar ? 'لا يوجد مصدر من هذا النوع مخزّن داخل هذا الدرس.' : adminText('No source of this type is stored in this lesson.')}</div>}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
      {tab === 'json' && <button type="button" onClick={apply} className="mt-3 self-end rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">{ar ? 'تطبيق التغييرات على هذا الدرس' : adminText('Apply changes to this lesson')}</button>}
      <p className="mt-3 text-xs text-zinc-500">{ar ? 'التطبيق يحدّث المسودة. عاين الدرس واحفظ قبل النشر.' : 'Applying updates the draft. Preview and save before publishing.'}</p>
    </div>
  </div>;
}
