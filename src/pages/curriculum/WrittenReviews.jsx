import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, CheckCheck, ChevronDown, ChevronLeft, ChevronRight, ClipboardCheck, Clock3, LoaderCircle, RefreshCw, Send, Sparkles, TriangleAlert } from 'lucide-react';
import PageTitle from '../../components/ui/PageTitle';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';

const base = '/admin/curriculum';
const control = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50';
const primary = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-800 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-50';
const field = 'mt-2 w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm text-zinc-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-100 disabled:opacity-60';
const selectText = (ar) => (en, arabic) => ar ? arabic : en;
const isCorrect = value => value === 1 || value === true;
function message(error, fallback, tr) {
  if (error.response?.status === 409) return tr('This answer changed. Refresh before reviewing again.', 'تغيّرت الإجابة. حدّث القائمة قبل مراجعتها مجددًا.');
  const value = error.response?.data?.error;
  return typeof value === 'string' ? value : fallback;
}

function ReviewCard({ row, aiEnabled, onUpdated, onDirty, ar }) {
  const tr = selectText(ar);
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState(row.feedback || '');
  const [result, setResult] = useState(row.is_correct == null ? '' : isCorrect(row.is_correct) ? 'correct' : 'needs_work');
  const [reference, setReference] = useState(row.reference_text || '');
  const [savedReference, setSavedReference] = useState(row.reference_text || '');
  const [ai, setAi] = useState(row.ai);
  const [version, setVersion] = useState(row.version);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const reviewed = row.status === 'reviewed';
  const initialResult = row.is_correct == null ? '' : isCorrect(row.is_correct) ? 'correct' : 'needs_work';
  const dirty = feedback !== (row.feedback || '') || result !== initialResult || reference !== savedReference;
  useEffect(() => { onDirty(row.id, dirty); return () => onDirty(row.id, false); }, [dirty, row.id, onDirty]);
  const date = row.reviewed_at || row.updated_at;
  const displayDate = date && !Number.isNaN(new Date(date).getTime())
    ? new Intl.DateTimeFormat(ar ? 'ar-IQ' : 'en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(date)) : '';
  const feedbackItems = Array.isArray(ai?.feedback) ? ai.feedback : [];
  async function send(action) {
    if (busy) return;
    setBusy(action); setError('');
    try {
      const body = action === 'ai'
        ? { version, reference: reference.trim() }
        : { version, is_correct: result === 'correct', feedback: feedback.trim() };
      const { data } = await api.post(base + '/written-reviews/' + row.id + '/' + action, body);
      if (action === 'ai') {
        // AI updates the server version; preserve the human's unsent feedback and result.
        setAi(data.ai); setVersion(v => Number(v) + 1); setSavedReference(reference);
      } else {
        onDirty(row.id, false);
        await onUpdated();
      }
    } catch (e) {
      setConflict(e.response?.status === 409);
      setError(message(e, tr('Unable to save the review. Try again.', 'تعذّر حفظ المراجعة. حاول مجددًا.'), tr));
    } finally { setBusy(''); }
  }
  return <article className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
    <div className="flex flex-wrap items-start justify-between gap-3 p-4 sm:p-5">
      <div className="min-w-0 flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className={'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ' + (reviewed ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800')}>
            {reviewed ? <CheckCheck size={14} /> : <Clock3 size={14} />}{reviewed ? tr('Reviewed', 'تمت المراجعة') : tr('Pending', 'بانتظار المراجعة')}
          </span>
          {reviewed && <span className="text-xs text-zinc-500">{isCorrect(row.is_correct) ? tr('Correct answer', 'إجابة صحيحة') : tr('Needs changes', 'تحتاج إلى تعديل')}</span>}
          {dirty && <span className="text-xs text-amber-800">{tr('Unsaved changes', 'تغييرات غير محفوظة')}</span>}
        </div>
        <h2 className="break-words text-base font-semibold text-zinc-900" dir="auto">{row.lesson_title || row.lesson_id}</h2>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-500">
          <Link to={'/learning/learners/' + row.user_id} className="font-medium text-emerald-800 hover:underline">{tr('Learner', 'الطالب')} <bdi>#{row.user_id}</bdi></Link>
          {displayDate && <time dateTime={date}>{displayDate}</time>}
        </div>
      </div>
      <button type="button" className={control} aria-expanded={open} aria-controls={'review-' + row.id} onClick={() => setOpen(v => !v)}>
        {reviewed ? tr('View review', 'عرض المراجعة') : tr('Review answer', 'مراجعة الإجابة')}<ChevronDown size={16} className={open ? 'rotate-180' : ''} />
      </button>
    </div>
    {open && <div id={'review-' + row.id} className="space-y-5 border-t border-zinc-100 p-4 sm:p-5">
      <div className="grid gap-4 md:grid-cols-2">
        <section className="min-w-0"><h3 className="mb-2 text-sm font-medium text-zinc-500">{tr('Question', 'السؤال')}</h3><p className="whitespace-pre-wrap break-words text-sm leading-7 text-zinc-900" dir="auto">{row.question_text}</p></section>
        <section className="min-w-0 rounded-lg bg-zinc-50 p-4"><h3 className="mb-2 text-sm font-medium text-zinc-500">{tr('Learner answer', 'إجابة الطالب')}</h3><p className="whitespace-pre-wrap break-words text-sm leading-7 text-zinc-900" dir="auto">{row.answer_text}</p></section>
      </div>
      <details className="rounded-lg border border-zinc-200 p-4">
        <summary className="cursor-pointer text-sm font-medium text-zinc-700">{tr('Reference & AI assistance', 'الإجابة المرجعية ومساعدة الذكاء الاصطناعي')}</summary>
        <label className="mt-4 block text-sm font-medium text-zinc-700">{tr('Approved reference answer', 'الإجابة المرجعية المعتمدة')}
          <textarea className={field} dir="auto" rows={3} maxLength={12000} disabled={!!busy || conflict} value={reference} onChange={e => setReference(e.target.value)} />
        </label>
        <button type="button" className={control + ' mt-3'} disabled={!aiEnabled || !!busy || !reference.trim() || conflict} onClick={() => send('ai')}>
          {busy === 'ai' ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}{tr('Suggest feedback', 'اقتراح ملاحظات')}
        </button>
        <p className="mt-2 text-xs leading-6 text-zinc-500">{!aiEnabled ? tr('AI assistance is unavailable or turned off. ', 'مساعدة الذكاء الاصطناعي متوقفة أو غير متاحة. ') : ''}{tr('Suggestions stay private until you approve the review.', 'يبقى الاقتراح خاصًا حتى تعتمد المراجعة.')}</p>
        {ai && <div className="mt-4 space-y-2 rounded-lg bg-emerald-50 p-4 text-sm text-zinc-700">
          <p className="font-medium">{tr('Suggested score', 'التقييم المقترح')}: <bdi>{ai.score} / {ai.max_score}</bdi></p>
          {feedbackItems.map((item, i) => <p key={item.id || i} className="whitespace-pre-wrap break-words" dir="auto">{item.feedback}</p>)}
          <button type="button" disabled={!!busy || !feedbackItems.length || conflict} className={control} onClick={() => setFeedback(feedbackItems.map(f => f.feedback).filter(Boolean).join('\n'))}>{tr('Use suggested feedback', 'استخدام الملاحظات المقترحة')}</button>
        </div>}
      </details>
      <form onSubmit={e => { e.preventDefault(); if (result && feedback.trim() && !busy && !conflict) send('review'); }} className="space-y-4">
        <label className="block text-sm font-medium text-zinc-700">{tr('Review result', 'نتيجة المراجعة')}
          <select className={field + ' sm:max-w-xs sm:block'} required value={result} disabled={!!busy || conflict} onChange={e => setResult(e.target.value)}>
            <option value="" disabled>{tr('Choose a result', 'اختر النتيجة')}</option>
            <option value="correct">{tr('Correct answer', 'إجابة صحيحة')}</option>
            <option value="needs_work">{tr('Needs changes', 'تحتاج إلى تعديل')}</option>
          </select>
        </label>
        <label className="block text-sm font-medium text-zinc-700">{tr('Feedback for the learner', 'ملاحظات للطالب')}
          <textarea className={field} dir="auto" rows={4} required maxLength={12000} disabled={!!busy || conflict} value={feedback} onChange={e => setFeedback(e.target.value)} placeholder={tr('Explain what is correct and what to improve…', 'وضّح نقاط الإجابة الصحيحة وما يحتاج إلى تحسين…')} />
        </label>
        {error && <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-700"><TriangleAlert size={16} className="mt-0.5 shrink-0" />{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
          <p className="text-xs text-zinc-500">{tr('Approval sends feedback and updates learner progress.', 'الاعتماد يرسل الملاحظات ويحدّث تقدّم الطالب.')}</p>
          <button type="submit" className={primary} disabled={!!busy || !result || !feedback.trim() || conflict || (reviewed && !dirty)}>
            {busy === 'review' ? <LoaderCircle size={16} className="animate-spin" /> : <Send size={16} />}{busy === 'review' ? tr('Saving…', 'جارٍ الحفظ…') : reviewed ? tr('Update review', 'تحديث المراجعة') : tr('Approve review', 'اعتماد المراجعة')}
          </button>
        </div>
      </form>
    </div>}
  </article>;
}

export default function WrittenReviews() {
  const { lang, isRtl } = useLocale();
  const ar = lang === 'ar', tr = selectText(ar);
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('pending');
  const [page, setPage] = useState(0);
  const [settings, setSettings] = useState(null);
  const [settingsError, setSettingsError] = useState(false);
  const [settingsBusy, setSettingsBusy] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(false);
  const request = useRef(0), dirtyRows = useRef(new Set());
  const onDirty = useCallback((id, dirty) => { if (dirty) dirtyRows.current.add(id); else dirtyRows.current.delete(id); }, []);
  const confirmDiscard = () => !dirtyRows.current.size || window.confirm(tr('Discard unsaved review changes?', 'هل تريد تجاهل تغييرات المراجعة غير المحفوظة؟'));
  useEffect(() => {
    const warn = e => { if (dirtyRows.current.size) { e.preventDefault(); e.returnValue = ''; } };
    window.addEventListener('beforeunload', warn);
    return () => { window.removeEventListener('beforeunload', warn); request.current++; };
  }, []);
  const load = useCallback(async (silent = false) => {
    const id = ++request.current;
    if (!silent) setLoading(true); setError('');
    try {
      const { data } = await api.get(base + '/written-reviews', { params: { status, page } });
      if (!Array.isArray(data)) throw new Error('Invalid review response');
      if (id === request.current) { setRows(data); }
    } catch (e) {
      if (id === request.current) { setRows([]); setError(e); }
    } finally { if (id === request.current) setLoading(false); }
  }, [status, page]);
  useEffect(() => { load(); return () => { request.current++; }; }, [load]);
  const loadSettings = useCallback(async () => {
    setSettingsBusy(true); setSettingsError(false);
    try { const { data } = await api.get(base + '/written-review-settings'); setSettings(data); }
    catch { setSettingsError(true); }
    finally { setSettingsBusy(false); }
  }, []);
  useEffect(() => { loadSettings(); }, [loadSettings]);
  async function toggle() {
    if (!settings || settingsBusy) return;
    setSettingsBusy(true); setSettingsError(false);
    try { const { data } = await api.put(base + '/written-review-settings', { ai_enabled: !settings.ai_enabled }); setSettings(data); }
    catch { setSettingsError(true); }
    finally { setSettingsBusy(false); }
  }
  async function updated() { setNotice(true); await load(true); }
  const Back = isRtl ? ChevronRight : ChevronLeft, Next = isRtl ? ChevronLeft : ChevronRight;
  return <section className="mx-auto max-w-6xl space-y-5" dir={isRtl ? 'rtl' : 'ltr'} aria-label={tr('Lesson answer reviews', 'مراجعة إجابات الدروس')}>
    <PageTitle as="h1" className="sr-only">{tr('Lesson answer reviews', 'مراجعة إجابات الدروس')}</PageTitle>
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-3 sm:p-4">
      <div className="flex flex-wrap gap-1" role="group" aria-label={tr('Review status', 'حالة المراجعة')}>
        {[['pending', tr('Pending', 'بانتظار المراجعة'), Clock3], ['reviewed', tr('Reviewed', 'تمت المراجعة'), CheckCheck], ['all', tr('All', 'الكل'), ClipboardCheck]].map(([value, label, Icon]) =>
          <button type="button" key={value} aria-pressed={status === value} disabled={loading} onClick={() => { if (value !== status && confirmDiscard()) { setNotice(false); setPage(0); setStatus(value); } }} className={'inline-flex min-h-10 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium disabled:opacity-60 ' + (status === value ? 'bg-emerald-50 text-emerald-900' : 'text-zinc-500 hover:bg-zinc-50')}><Icon size={16} />{label}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" role="switch" aria-checked={!!settings?.ai_enabled} disabled={!settings || settingsBusy} onClick={toggle} className={control}>
          {settingsBusy ? <LoaderCircle size={16} className="animate-spin" /> : <Sparkles size={16} />}{tr('AI assistance', 'مساعدة الذكاء الاصطناعي')}
          <span className={'relative inline-flex h-5 w-9 shrink-0 rounded-full ' + (settings?.ai_enabled ? 'bg-emerald-700' : 'bg-zinc-200')} aria-hidden="true"><span className={'absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-all ' + (settings?.ai_enabled ? 'end-0.5' : 'start-0.5')} /></span>
        </button>
        <button type="button" className={control} disabled={loading} onClick={() => { if (confirmDiscard()) { setNotice(false); load(); } }}><RefreshCw size={16} className={loading ? 'animate-spin' : ''} />{tr('Refresh', 'تحديث')}</button>
      </div>
    </div>
    {settingsError && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><span>{tr('Unable to load or update AI settings. Manual reviews are still available.', 'تعذّر تحميل إعدادات الذكاء الاصطناعي أو تحديثها. يمكنك متابعة المراجعة اليدوية.')}</span><button type="button" className={control} disabled={settingsBusy} onClick={loadSettings}>{tr('Retry', 'إعادة المحاولة')}</button></div>}
    {notice && !loading && !error && <p role="status" className="flex items-center gap-2 text-sm text-emerald-800"><Check size={16} />{tr('Review saved.', 'تم حفظ المراجعة.')}</p>}
    {loading ? <div role="status" aria-label={tr('Loading answers', 'جارٍ تحميل الإجابات')} className="space-y-3">{[0, 1, 2].map(i => <div key={i} className="animate-pulse space-y-3 rounded-xl border border-zinc-200 bg-white p-5"><div className="h-5 w-24 rounded bg-zinc-100" /><div className="h-4 w-2/3 rounded bg-zinc-100" /><div className="h-3 w-1/3 rounded bg-zinc-100" /></div>)}</div>
      : error ? <div role="alert" className="rounded-xl border border-red-200 bg-white p-8 text-center"><TriangleAlert className="mx-auto mb-3 text-red-600" size={28} /><p className="text-sm text-red-700">{message(error, tr('Unable to load answers. Try again.', 'تعذّر تحميل الإجابات. حاول مجددًا.'), tr)}</p><button type="button" className={control + ' mt-4'} onClick={() => load()}><RefreshCw size={16} />{tr('Retry', 'إعادة المحاولة')}</button></div>
      : rows.length ? <div className="space-y-3">{rows.map(row => <ReviewCard key={row.id + ':' + row.version} row={row} ar={ar} aiEnabled={!!settings?.ai_enabled && !settingsError} onUpdated={updated} onDirty={onDirty} />)}</div>
      : <div className="rounded-xl border border-zinc-200 bg-white px-5 py-14 text-center"><div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-800"><ClipboardCheck size={24} /></div><p className="font-medium text-zinc-900">{status === 'pending' ? tr('No answers waiting for review', 'لا توجد إجابات بانتظار المراجعة') : status === 'reviewed' ? tr('No reviewed answers yet', 'لا توجد إجابات تمت مراجعتها بعد') : tr('No written answers yet', 'لا توجد إجابات كتابية بعد')}</p><p className="mt-2 text-sm text-zinc-500">{tr('Learner submissions will appear here.', 'ستظهر هنا الإجابات التي يرسلها الطلاب.')}</p></div>}
    {(page > 0 || rows.length === 50) && <nav aria-label={tr('Review pages', 'صفحات المراجعات')} className="flex items-center justify-between gap-3">
      <button type="button" className={control} disabled={!page || loading} onClick={() => { if (confirmDiscard()) { setNotice(false); setPage(p => p - 1); } }}><Back size={16} />{tr('Previous', 'السابق')}</button>
      <span className="text-sm text-zinc-500" aria-live="polite">{tr('Page', 'الصفحة')} {page + 1}</span>
      <button type="button" className={control} disabled={rows.length < 50 || loading || !!error} onClick={() => { if (confirmDiscard()) { setNotice(false); setPage(p => p + 1); } }}>{tr('Next', 'التالي')}<Next size={16} /></button>
    </nav>}
  </section>;
}
