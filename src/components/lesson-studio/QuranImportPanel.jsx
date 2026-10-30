import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useRef, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { makeBlock } from './blockTypes';
import { loadVerseAudio, chapterVerseCount, RECITERS } from './quranImport';
export default function QuranImportPanel({ onImport }) {
  useAdminText();

  const { lang } = useLocale(), label = (en, ar) => lang === 'ar' ? ar : en;
  const [chapter, setChapter] = useState('18'), [from, setFrom] = useState('1'), [to, setTo] = useState(''), [reciter, setReciter] = useState('7');
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const controller = useRef(null);
  useEffect(() => () => controller.current?.abort(), []);
  async function importVerses() {
    const c = Number(chapter), first = Number(from);
    if (!Number.isInteger(c) || c < 1 || c > 114 || !Number.isInteger(first) || first < 1) { setMessage(label('Invalid surah or verse number.', 'رقم السورة أو الآية غير صالح.')); return; }
    setBusy(true); setMessage(''); controller.current = new AbortController();
    try {
      const count = await chapterVerseCount(c, controller.current.signal), last = to.trim() ? Number(to) : count;
      if (!Number.isInteger(last) || last < first || last > count) throw new Error(label('Invalid verse range.', 'مدى الآيات غير صالح.'));
      const blocks = [];
      for (let i = first; i <= last; i++) {
        setMessage(`${i-first+1} / ${last-first+1}`);
        const v = await loadVerseAudio(`${c}:${i}`, reciter, controller.current.signal), b = makeBlock('paragraph');
        b.props = { ...b.props, islamicRole: 'verse', ...v.props }; b.content = [{ type: 'text', text: v.text }]; blocks.push(b);
      }
      onImport(blocks); setMessage(label('Imported. Preview, save, then publish.', 'تم الاستيراد. عاين ثم احفظ وانشر.'));
    } catch (e) { setMessage(e.name === 'AbortError' ? label('Import cancelled.', 'أُلغي الاستيراد.') : e.message); }
    finally { setBusy(false); }
  }
  return <details className="mb-2 rounded-lg border border-amber-200 bg-white p-2 text-xs text-teal-900"><summary className="cursor-pointer">{label('Import Quran recitation', 'استيراد سورة مع التلاوة')}</summary><div className="mt-2 space-y-2">
    {[[label('Surah number (1–114)', 'رقم السورة (1–114)'),chapter,setChapter],[label('First verse', 'من الآية'),from,setFrom],[label('Last verse (blank = whole surah)', 'إلى الآية (فارغ = نهاية السورة)'),to,setTo]].map(([title,value,set]) => <label className="block" key={title}>{title}<input aria-label={adminText(title)} type="number" min="1" value={value} disabled={busy} onChange={e => set(e.target.value)} className="mt-1 w-full rounded border border-amber-200 p-2" /></label>)}
    <label className="block">{label('Reciter', 'القارئ')}<select aria-label={adminText(label('Reciter', 'القارئ'))} value={reciter} disabled={busy} onChange={e => setReciter(e.target.value)} className="mt-1 w-full rounded border border-amber-200 p-2">{RECITERS.map(r => <option key={r.id} value={r.id}>{adminText(r.name)}</option>)}</select></label>
    <button type="button" disabled={busy} onClick={importVerses} className="w-full rounded bg-teal-800 p-2 text-white disabled:opacity-50">{label('Import verses and audio', 'استيراد الآيات والصوت')}</button>
    {busy && <button type="button" onClick={() => controller.current?.abort()}>{label('Cancel', 'إلغاء')}</button>}
    <p role="status">{message}</p><p>{label('Needs internet. Audio and timings are saved with the blocks. Playback starts on demand.', 'يتطلب الإنترنت. يُحفظ رابط الصوت والتوقيت مع البلوكات. يبدأ التشغيل عند الضغط فقط.')}</p>
  </div></details>;
}
