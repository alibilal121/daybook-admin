import { curriculumLabel } from '../../../i18n/curriculumLabel';
import PageTitle from "../../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../../components/ui/labels";
import { adminText, useAdminText } from "../../../i18n/adminText";
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, ChevronDown, ArrowLeft, Search } from 'lucide-react';
import api from '../../../api/client';
import { crud } from '../../../api/curriculum';
import { useLocale } from '../../../contexts/LocaleContext';
import LegacyLessonsList from './LegacyLessonsList';

function Cover({ color, initial }) {
  useAdminText();

  return <div aria-hidden="true" className="relative flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg font-semibold text-white shadow-sm" style={{background: color || '#10b981'}}>
    <span className="absolute inset-y-0 start-0 w-1.5 bg-black/25" /><span className="absolute inset-y-0 start-1.5 w-px bg-white/30" />
    <span className="absolute inset-y-1.5 end-0 w-1 bg-white/85" /><span className="relative ps-1.5">{initial}</span>
  </div>;
}
function initial(name) { const s = (name || '?').trim(); return (/^ال.{2,}/.test(s) ? s.slice(2) : s)[0]; }
function Unit({ unit, ar, query, first }) {
  useAdminText();

  const [open, setOpen] = useState(first);
  useEffect(() => { if (query) setOpen(true); }, [query]);
  const lessons = unit.lessons.map((l, i) => ({...l, number: i + 1})).filter(l => (l.title || l.code || '').toLowerCase().includes(query.toLowerCase()));
  if (!lessons.length) return null;
  return <div className="overflow-hidden rounded-xl border border-line bg-surface">
    <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-start justify-between gap-3 px-4 py-3.5 text-start hover:bg-paper sm:px-5">
      <span className="flex items-start gap-3"><BookOpen className="mt-0.5 h-4 w-4 text-mute" /><span><span className="block text-sm font-medium text-ink">{unit.title}</span><span className="mt-1 block text-xs text-slate">{unit.lessons.length} {ar ? 'درس' : adminText('lessons')}</span></span></span>
      <ChevronDown className={'h-4 w-4 text-mute ' + (open ? 'rotate-180' : '')} />
    </button>
    {open && <ul className="divide-y divide-line border-t border-line">{lessons.map(l => <li key={l.id}><Link to={'/curriculum/lessons/' + encodeURIComponent(l.id) + '/content'} className="group flex items-center gap-3 px-4 py-3 hover:bg-paper sm:gap-4 sm:px-5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-xs font-semibold text-slate">{l.number}</span>
      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{l.title || l.id}</span><span className="mt-1 block text-xs text-slate">{l.block_count || 0} {ar ? 'كتلة' : adminText('blocks')}{l.summary ? ' · ' + l.summary : ''}</span></span>
      <span className="text-xs font-medium text-emerald-700">{ar ? 'تعديل في الاستوديو' : adminText('Edit in studio')}</span><ChevronRight className="h-4 w-4 text-mute rtl:-scale-x-100" />
    </Link></li>)}</ul>}
  </div>;
}
export default function LessonsList({ embedded = false }) {
  useAdminText();

  const { lang } = useLocale(); const ar = lang === 'ar';
  const [stages, setStages] = useState([]); const [stage, setStage] = useState('');
  const [grades, setGrades] = useState([]); const [grade, setGrade] = useState('');
  const [branches, setBranches] = useState([]); const [branch, setBranch] = useState('');
  const [subjects, setSubjects] = useState([]); const [terms, setTerms] = useState([]);
  const [subject, setSubject] = useState(null); const [tree, setTree] = useState([]);
  const [loading, setLoading] = useState(false); const [error, setError] = useState('');
  const [query, setQuery] = useState(''); const [legacy, setLegacy] = useState(false);
  useEffect(() => {
    let live = true;
    crud('stages').list({lang}).then(data => { if(live) setStages(data); }).catch(() => { if(live) setError(ar ? 'تعذر تحميل المراحل' : 'Could not load stages'); });
    return () => { live = false; };
  }, [lang]);
  useEffect(() => {
    let live = true; setGrades([]);
    crud('grades').list({lang,...(stage ? {stage_id:stage} : {})}).then(data => { if(live) setGrades(data); }).catch(() => { if(live) setError(ar ? 'تعذر تحميل الصفوف' : 'Could not load grades'); });
    return () => { live = false; };
  }, [stage,lang]);
  useEffect(() => {
    let live = true; setBranches([]); setBranch(''); setSubject(null); setSubjects([]); setTerms([]);
    if (!grade) { setLoading(false); setError(''); return; }
    setLoading(true); setError(adminText(''));
    Promise.all([crud('branches').list({grade_id:grade,lang}), crud('subjects').list({grade_id:grade,lang}), crud('terms').list({grade_id:grade,lang})])
      .then(([b,s,t]) => { if (live) { setBranches(b.filter(x => Number(x.is_active) !== 0)); setSubjects(s); setTerms(t); } })
      .catch(() => { if (live) setError(adminText(ar ? 'تعذر تحميل الكتب' : 'Could not load books')); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [grade, lang]);
  useEffect(() => {
    let live = true; setTree([]); setQuery('');
    if (!subject || !grade) return;
    setLoading(true); setError(adminText(''));
    api.get('/admin/curriculum/grades/' + encodeURIComponent(grade) + '/subjects/' + encodeURIComponent(subject.id) + '/lesson-tree', {params:{lang}})
      .then(r => { if (live) setTree(r.data.filter(term => !term.branch_id || term.branch_id === branch)); })
      .catch(() => { if (live) setError(adminText(ar ? 'تعذر تحميل الدروس' : 'Could not load lessons')); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [grade, subject, branch, lang]);
  const books = useMemo(() => subjects.filter(s => terms.some(t => t.subject_id === s.id && (!t.branch_id || t.branch_id === branch))), [subjects,terms,branch]);
  if (legacy) return <><button onClick={() => setLegacy(false)} className="mb-4 text-sm text-emerald-700">{actionLabel(ar ? '← عرض الكتب' : adminText('← Book view'))}</button><LegacyLessonsList /></>;
  const selectClass = 'w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink';
  return <div className={embedded ? "mt-4" : "mx-auto max-w-6xl p-4 sm:p-6"} dir={ar ? 'rtl' : 'ltr'}>
    <div className={embedded ? "hidden" : "mb-5 flex flex-wrap items-center justify-between gap-3"}><div><PageTitle contextual as="h1" className="text-xl font-semibold text-ink">{headingLabel(ar ? 'الدروس' : adminText('Lessons'))}</PageTitle></div>{!embedded && <button onClick={() => setLegacy(true)} className="text-sm font-medium text-emerald-700">{actionLabel(ar ? 'إدارة جميع الدروس' : adminText('Manage all lessons'))}</button>}</div>
    <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-sm text-slate">{ar ? 'المرحلة' : 'Stage'}<select className={selectClass} value={stage} onChange={e => {setStage(e.target.value);setGrade('');setBranch('');setSubject(null);setSubjects([]);setTerms([]);setBranches([]);setTree([]);}}><option value="">{ar ? 'اختر المرحلة' : 'Select stage'}</option>{stages.map(s => <option key={s.id} value={s.id}>{curriculumLabel(s,'stage',lang)}</option>)}</select></label>
      <label className="text-sm text-slate">{ar ? 'الصف' : adminText('Grade')}<select className={selectClass} value={grade} disabled={embedded && !stage} onChange={e => setGrade(e.target.value)}><option value="">{adminText(ar ? 'اختر الصف' : 'Select grade')}</option>{grades.map(g => <option key={g.id} value={g.id}>{curriculumLabel(g,'grade',lang)}</option>)}</select></label>
      {branches.length > 0 && <label className="text-sm text-slate">{ar ? 'الفرع' : adminText('Branch')}<select className={selectClass} value={branch} onChange={e => {setBranch(e.target.value);setSubject(null);}}><option value="">{adminText(ar ? 'اختر الفرع' : 'Select branch')}</option>{branches.map(b => <option key={b.id} value={b.id}>{adminText(b.name || b.code)}</option>)}</select></label>}
    </div>
    {error && <p role="alert" className="mb-4 text-red-600">{error}</p>}{loading && <p className="text-sm text-slate">{ar ? 'جارٍ التحميل…' : adminText('Loading…')}</p>}
    {!loading && grade && branches.length > 0 && !branch && <p className="text-sm text-slate">{ar ? 'اختر الفرع لعرض الكتب.' : adminText('Select a branch to see the books.')}</p>}
    {!loading && grade && (!branches.length || branch) && !subject && <><div className="mb-3 flex items-baseline gap-3"><h2 className="text-sm font-semibold text-ink">{headingLabel(ar ? 'المواد' : adminText('Subjects'))}</h2><span className="h-px flex-1 bg-line" /><span className="text-xs text-slate">{books.length}</span></div>
      {books.length === 0 ? <p className="text-sm text-slate">{ar ? 'لا توجد كتب' : adminText('No books found')}</p> : <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">{books.map(s => <button key={s.id} onClick={() => setSubject(s)} className="group flex items-center gap-4 rounded-xl border border-line bg-surface p-4 text-start hover:border-emerald-500 hover:bg-emerald-50/30"><Cover color={s.color} initial={initial(s.name || s.code)} /><span className="min-w-0 flex-1 truncate font-medium text-ink">{s.name || s.code}</span><ChevronRight className="h-4 w-4 text-mute rtl:-scale-x-100" /></button>)}</div>}</>}
    {!loading && subject && <><button onClick={() => setSubject(null)} className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-emerald-700"><ArrowLeft className="h-4 w-4 rtl:rotate-180" />{actionLabel(ar ? 'العودة إلى المواد' : adminText('Back to subjects'))}</button>
      <div className="mb-6 flex items-center gap-4 rounded-xl border border-line bg-surface p-5"><Cover color={subject.color} initial={initial(subject.name || subject.code)} /><h2 className="text-xl font-semibold text-ink">{headingLabel(subject.name || subject.code)}</h2></div>
      <div className="relative mb-6 max-w-sm"><Search className="absolute start-3 top-2.5 h-4 w-4 text-mute" /><input className="h-9 w-full rounded-lg border border-line bg-surface pe-3 ps-9 text-sm text-ink" type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={adminText(ar ? 'ابحث في الدروس' : 'Search lessons')} /></div>
      {!error && tree.length === 0 && <p className="text-sm text-slate">{ar ? 'لا يوجد محتوى منشور بعد' : adminText('No published content yet')}</p>}
      {tree.map((term,ti) => <section key={term.id} className="mb-8"><div className="mb-3 flex items-baseline gap-3"><h2 className="text-sm font-semibold text-ink">{headingLabel(term.name)}</h2><span className="h-px flex-1 bg-line" /></div><div className="space-y-3">{term.units.map((u,ui) => <Unit key={u.id} unit={u} ar={ar} query={query} first={ti===0 && ui===0} />)}</div></section>)}
    </>}
  </div>;
}
