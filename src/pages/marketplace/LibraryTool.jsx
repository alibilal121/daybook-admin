import { useCallback, useEffect, useRef, useState } from 'react';
import { Headphones, FileText, Search, Download, EyeOff, Eye, Loader2, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import { useLocale } from '../../contexts/LocaleContext';
import { getLibraryBooks, updateLibraryBook, searchGutenberg, lookupAudio, importGutenberg, importAudio, getLibraryJob } from '../../api/marketplace';

const STAGES = [['kg', 'Kindergarten', 'روضة'], ['primary', 'Primary', 'ابتدائي'], ['middle', 'Middle', 'متوسط'], ['secondary', 'Secondary', 'إعدادي'], ['adult', 'Adult / university', 'بالغون / جامعي']];
const LANGS = [['ar', 'Arabic', 'العربية'], ['en', 'English', 'الإنكليزية'], ['fr', 'French', 'الفرنسية'], ['es', 'Spanish', 'الإسبانية'], ['de', 'German', 'الألمانية'], ['tr', 'Turkish', 'التركية'], ['zh', 'Chinese', 'الصينية'], ['ja', 'Japanese', 'اليابانية'], ['ko', 'Korean', 'الكورية'], ['ku', 'Kurdish', 'الكردية'], ['it', 'Italian', 'الإيطالية']];

/** Admin tool for the free-book library: see what is in it, fix language/stage, unpublish, find new books, add free audio. */
export default function LibraryTool() {
  const { lang } = useLocale();
  const ar = lang === 'ar' || lang === 'ku';
  const tr = (en, a) => (ar ? a : en);
  const [tab, setTab] = useState('books');
  const [books, setBooks] = useState(null);
  const [q, setQ] = useState({ topic: '', language: 'en' });
  const [found, setFound] = useState(null);
  const [picked, setPicked] = useState({});
  const [busy, setBusy] = useState('');
  const [job, setJob] = useState(null);
  const poll = useRef(null);

  const load = useCallback(() => getLibraryBooks().then(setBooks).catch(() => { setBooks([]); toast.error(tr('Could not load the library', 'تعذّر تحميل المكتبة')); }), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { load(); return () => clearInterval(poll.current); }, [load]);

  const watch = (id) => {
    clearInterval(poll.current);
    const tick = async () => {
      try {
        const j = await getLibraryJob(id); setJob(j);
        if (!j.running) { clearInterval(poll.current); load(); }
      } catch { clearInterval(poll.current); }
    };
    tick(); poll.current = setInterval(tick, 3000);
  };

  const patch = async (b, d) => {
    try { await updateLibraryBook(b.id, d); setBooks((l) => l.map((x) => (x.id === b.id ? { ...x, ...d } : x))); }
    catch (e) { toast.error(e.response?.data?.error || tr('Failed', 'فشل')); }
  };

  const search = async () => {
    setBusy('search'); setFound(null);
    try { const r = await searchGutenberg(q); setFound(r.items); setPicked({}); }
    catch (e) { toast.error(e.response?.data?.error || tr('Search failed (the source is slow, try again)', 'فشل البحث (المصدر بطيء، حاول مجددًا)')); }
    finally { setBusy(''); }
  };

  const importPicked = async () => {
    const ids = Object.keys(picked).filter((k) => picked[k]).map(Number);
    if (!ids.length) return;
    setBusy('import');
    try { const { id } = await importGutenberg(ids, q.language); setTab('job'); watch(id); toast.success(tr('Import started', 'بدأ الاستيراد')); }
    catch (e) { toast.error(e.response?.data?.error || tr('Failed', 'فشل')); }
    finally { setBusy(''); }
  };

  const addAudio = async (b) => {
    setBusy(b.id);
    try {
      const m = await lookupAudio({ title: b.title_en, author: '' });
      if (!m.match) { toast.info(tr('No matching free recording found', 'لا يوجد تسجيل مجاني مطابق')); return; }
      const { id } = await importAudio(b.id); setTab('job'); watch(id);
    } catch (e) { toast.error(e.response?.data?.error || tr('Failed', 'فشل')); }
    finally { setBusy(''); }
  };

  const cell = 'px-3 py-2 text-sm align-middle';
  return (
    <div className="max-w-6xl" dir={ar ? 'rtl' : 'ltr'}>
      <div className="mb-5 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight">{tr('Free-book library', 'مكتبة الكتب المجانية')}</h2>
          <p className="mt-1 text-sm text-zinc-500">{tr('Books and audiobooks with open licences (public domain, CC BY, CC BY-SA). Set the language and stage, unpublish weak books, find new ones.', 'كتب وكتب مسموعة بتراخيص مفتوحة (ملك عام، CC BY، CC BY-SA). حدّد اللغة والمرحلة، وألغِ نشر الضعيف، وابحث عن جديد.')}</p>
        </div>
        <button type="button" onClick={load} className="inline-flex h-9 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 text-sm hover:bg-zinc-50"><RefreshCw size={14} /> {tr('Refresh', 'تحديث')}</button>
      </div>

      <div className="mb-4 flex gap-2 border-b border-zinc-200">
        {[['books', tr('Library books', 'كتب المكتبة')], ['find', tr('Find books', 'ابحث عن كتب')], ['job', tr('Import status', 'حالة الاستيراد')]].map(([k, label]) => (
          <button key={k} type="button" onClick={() => setTab(k)} className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === k ? 'border-emerald-600 text-emerald-700' : 'border-transparent text-zinc-500 hover:text-zinc-800'}`}>{label}</button>
        ))}
      </div>

      {tab === 'books' && (
        <div className="overflow-x-auto rounded-xl border border-zinc-200 bg-white">
          {books === null ? <div className="p-6 text-zinc-400">…</div> : (
            <table className="w-full text-start">
              <thead className="bg-zinc-50 text-xs uppercase tracking-wide text-zinc-500">
                <tr><th className={cell}>{tr('Book', 'الكتاب')}</th><th className={cell}>{tr('Language', 'اللغة')}</th><th className={cell}>{tr('Stage', 'المرحلة')}</th><th className={cell}>{tr('Offers', 'يتوفر')}</th><th className={cell}>{tr('Status', 'الحالة')}</th><th className={cell} /></tr>
              </thead>
              <tbody>
                {books.map((b) => (
                  <tr key={b.id} className="border-t border-zinc-100">
                    <td className={cell}><div className="font-semibold" dir="auto">{b.title_en}</div><div className="text-xs text-zinc-500">{b.subject_name || tr('No subject', 'بلا مادة')}</div></td>
                    <td className={cell}>
                      <select value={b.language || ''} onChange={(e) => patch(b, { language: e.target.value })} className="rounded-lg border border-zinc-200 px-2 py-1 text-sm">
                        <option value="">—</option>{LANGS.map(([c, en, a]) => <option key={c} value={c}>{ar ? a : en}</option>)}
                      </select>
                    </td>
                    <td className={cell}>
                      <select value={b.stage || ''} onChange={(e) => patch(b, { stage: e.target.value })} className="rounded-lg border border-zinc-200 px-2 py-1 text-sm">
                        <option value="">—</option>{STAGES.map(([c, en, a]) => <option key={c} value={c}>{ar ? a : en}</option>)}
                      </select>
                    </td>
                    <td className={cell}>
                      <span className="inline-flex items-center gap-2">
                        <span className={b.has_text ? 'text-emerald-700' : 'text-zinc-300'} title={tr('Text (PDF/EPUB/chapters)', 'نص')}><FileText size={16} /></span>
                        <span className={b.has_audio ? 'text-emerald-700' : 'text-zinc-300'} title={tr('Audiobook', 'كتاب مسموع')}><Headphones size={16} /></span>
                      </span>
                    </td>
                    <td className={cell}><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${b.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-zinc-100 text-zinc-500'}`}>{b.status === 'published' ? tr('Published', 'منشور') : tr('Unpublished', 'غير منشور')}</span></td>
                    <td className={`${cell} whitespace-nowrap text-end`}>
                      {!b.has_audio && (
                        <button type="button" disabled={busy === b.id} onClick={() => addAudio(b)} className="me-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-50 disabled:opacity-50">
                          {busy === b.id ? <Loader2 size={13} className="animate-spin" /> : <Headphones size={13} />} {tr('Find audio', 'ابحث عن صوت')}
                        </button>
                      )}
                      <button type="button" onClick={() => patch(b, { status: b.status === 'published' ? 'archived' : 'published' })} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-zinc-600 hover:bg-zinc-100">
                        {b.status === 'published' ? <><EyeOff size={13} /> {tr('Unpublish', 'إلغاء النشر')}</> : <><Eye size={13} /> {tr('Publish', 'نشر')}</>}
                      </button>
                    </td>
                  </tr>
                ))}
                {books.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-zinc-400">{tr('No library books yet.', 'لا توجد كتب بعد.')}</td></tr>}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'find' && (
        <div>
          <div className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-zinc-200 bg-white p-4">
            <label className="text-sm"><div className="mb-1 text-xs font-semibold text-zinc-500">{tr('Language', 'اللغة')}</div>
              <select value={q.language} onChange={(e) => setQ({ ...q, language: e.target.value })} className="rounded-lg border border-zinc-200 px-2 py-2 text-sm">{LANGS.map(([c, en, a]) => <option key={c} value={c}>{ar ? a : en}</option>)}</select></label>
            <label className="min-w-[14rem] flex-1 text-sm"><div className="mb-1 text-xs font-semibold text-zinc-500">{tr('Topic (optional)', 'الموضوع (اختياري)')}</div>
              <input value={q.topic} onChange={(e) => setQ({ ...q, topic: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && search()} placeholder="science, history, fairy tales…" className="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm" /></label>
            <button type="button" onClick={search} disabled={busy === 'search'} className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60">{busy === 'search' ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />} {tr('Search Project Gutenberg', 'ابحث في مشروع غوتنبرغ')}</button>
          </div>
          <p className="mb-3 text-xs text-zinc-500">{tr('Public-domain books only. The source is slow: a search can take up to a minute.', 'كتب الملك العام فقط. المصدر بطيء: قد يستغرق البحث دقيقة.')}</p>
          {found && (
            <div className="rounded-xl border border-zinc-200 bg-white">
              {found.length === 0 && <div className="p-6 text-center text-zinc-400">{tr('Nothing found.', 'لا توجد نتائج.')}</div>}
              {found.map((b) => (
                <label key={b.id} className={`flex items-start gap-3 border-b border-zinc-100 px-4 py-3 last:border-0 ${b.imported ? 'opacity-50' : 'cursor-pointer hover:bg-zinc-50'}`}>
                  <input type="checkbox" disabled={b.imported} checked={!!picked[b.id]} onChange={(e) => setPicked({ ...picked, [b.id]: e.target.checked })} className="mt-1" />
                  <span className="min-w-0 flex-1"><span className="block text-sm font-semibold" dir="auto">{b.title}</span><span className="block text-xs text-zinc-500" dir="auto">{b.authors.join(', ')} · {b.subjects.join(' · ')}</span></span>
                  <span className="text-xs text-zinc-400">{b.imported ? tr('Already added', 'مضاف سابقًا') : `${b.downloads?.toLocaleString?.() || 0} ↓`}</span>
                </label>
              ))}
              {found.length > 0 && <div className="flex justify-end p-3"><button type="button" onClick={importPicked} disabled={busy === 'import' || !Object.values(picked).some(Boolean)} className="inline-flex h-10 items-center gap-2 rounded-lg bg-emerald-600 px-4 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"><Download size={15} /> {tr('Import selected', 'استيراد المحدد')}</button></div>}
            </div>
          )}
        </div>
      )}

      {tab === 'job' && (
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          {!job ? <p className="text-sm text-zinc-500">{tr('No import has been started in this session.', 'لم يبدأ أي استيراد في هذه الجلسة.')}</p> : (
            <>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold">{job.running ? <><Loader2 size={15} className="animate-spin text-emerald-600" /> {tr('Running…', 'قيد التنفيذ…')}</> : tr('Finished', 'انتهى')}</div>
              <pre className="max-h-96 overflow-auto rounded-lg bg-zinc-900 p-3 text-xs leading-relaxed text-zinc-100" dir="ltr">{job.log || '…'}</pre>
            </>
          )}
        </div>
      )}
    </div>
  );
}
