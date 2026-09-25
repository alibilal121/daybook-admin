import { useState, useEffect, useRef } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { crud } from '../../api/curriculum';

// Iraqi curriculum → subject IDs per grade
const SUBJECTS_BY_GRADE_CODE = {
  kg1: ['sub-kg-language','sub-kg-math','sub-kg-explore','sub-kg-social','sub-kg-motor','sub-kg-art'],
  kg2: ['sub-kg-language','sub-kg-math','sub-kg-explore','sub-kg-social','sub-kg-motor','sub-kg-art'],
  g1: ['sub-islamic','sub-arabic','sub-math','sub-science','sub-english'],
  g2: ['sub-islamic','sub-arabic','sub-math','sub-science','sub-english'],
  g3: ['sub-islamic','sub-arabic','sub-math','sub-science','sub-english'],
  g4: ['sub-islamic','sub-arabic','sub-arabic-grammar','sub-math','sub-science','sub-english','sub-social'],
  g5: ['sub-islamic','sub-arabic','sub-arabic-grammar','sub-math','sub-science','sub-english','sub-social'],
  g6: ['sub-islamic','sub-arabic','sub-arabic-grammar','sub-math','sub-science','sub-english','sub-social'],
  g7: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-physics','sub-chemistry','sub-biology','sub-social','sub-cs','sub-moral'],
  g8: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-physics','sub-chemistry','sub-biology','sub-social','sub-cs','sub-moral'],
  g9: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-physics','sub-chemistry','sub-biology','sub-social','sub-cs','sub-moral'],
  g10: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-physics','sub-chemistry','sub-biology','sub-history','sub-geography'],
  g11: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-physics','sub-chemistry','sub-biology','sub-history','sub-geography','sub-philosophy','sub-sociology','sub-economics'],
  g12: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-physics','sub-chemistry','sub-biology','sub-history','sub-geography','sub-economics'],
  voc1: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-cs','sub-moral'],
  voc2: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-cs','sub-moral'],
  voc3: ['sub-islamic','sub-arabic','sub-english','sub-math','sub-cs','sub-moral'],
};

export default function NewLessonModal({ onClose, defaultUnitId = '' }) {
  const { t } = useLocale();
  const nav = useNavigate();
  const [units, setUnits] = useState([]);
  const [terms, setTerms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [grades, setGrades] = useState([]);
  const [stages, setStages] = useState([]);
  const [loading, setLoading] = useState(false);
  const idInputRef = useRef(null);

  const [form, setForm] = useState({
    unit_id: defaultUnitId,
    code: '',
    title_en: '',
    title_ar: '',
    title_ku: '',
    estimated_minutes: 10,
    rank_order: 0,
  });
  const [activeTitleLang, setActiveTitleLang] = useState('ar');

  const [cascade, setCascade] = useState({
    stage_id: '', grade_id: '', subject_id: '', term_id: '',
  });

  // ID editing state
  const [manualId, setManualId] = useState('');
  const [idStatus, setIdStatus] = useState('idle'); // idle | checking | available | taken

  // Collision dialog state
  const [collision, setCollision] = useState(null);

  const setCascadeAndReset = (key, value) => {
    setCascade(prev => {
      const next = { ...prev, [key]: value };
      if (key === 'stage_id')   { next.grade_id = ''; next.subject_id = ''; next.term_id = ''; }
      if (key === 'grade_id')   { next.subject_id = ''; next.term_id = ''; }
      if (key === 'subject_id') { next.term_id = ''; }
      return next;
    });
    setForm(f => ({ ...f, unit_id: '' }));
    setManualId('');
    setIdStatus('idle');
  };

  useEffect(() => {
    crud('units').list().then(setUnits).catch(() => {});
    crud('terms').list().then(setTerms).catch(() => {});
    crud('subjects').list().then(setSubjects).catch(() => {});
    crud('grades').list().then(setGrades).catch(() => {});
    crud('stages').list().then(setStages).catch(() => {});
  }, []);

  // Live availability check as the user types
  useEffect(() => {
    if (!manualId) { setIdStatus('idle'); return; }
    if (!manualId.startsWith('lesson-') || manualId.length < 8) {
      setIdStatus('taken');
      return;
    }
    setIdStatus('checking');
    let cancelled = false;
    const t = setTimeout(async () => {
      try {
        const existing = await crud('lessons').get(manualId).catch(() => null);
        if (cancelled) return;
        // Only a real lesson object counts — a 404 body like {error: '...'}
        // is truthy but has no .id matching manualId.
        const isReal = existing && typeof existing === 'object' && existing.id === manualId;
        setIdStatus(isReal ? 'taken' : 'available');
      } catch {
        if (!cancelled) setIdStatus('idle');
      }
    }, 350);
    return () => { cancelled = true; clearTimeout(t); };
  }, [manualId]);

  const gradeOptions = cascade.stage_id
    ? grades.filter(g => g.stage_id === cascade.stage_id)
    : grades;

  const termOptionsBase = terms.filter(t => {
    if (cascade.grade_id   && t.grade_id   !== cascade.grade_id)   return false;
    if (cascade.subject_id && t.subject_id !== cascade.subject_id) return false;
    return true;
  });

  const subjectOptions = (() => {
    if (!cascade.grade_id) return subjects;
    const grade = grades.find(g => g.id === cascade.grade_id);
    const gradeCode = grade?.code || '';
    const allowedIds = SUBJECTS_BY_GRADE_CODE[gradeCode];
    if (allowedIds) {
      const allowed = new Set(allowedIds);
      return subjects.filter(s => allowed.has(s.id));
    }
    // Fallback: use term-based filter
    return subjects.filter(sub =>
      terms.some(t => t.grade_id === cascade.grade_id && t.subject_id === sub.id)
    );
  })();

  const unitOptions = units.filter(u => {
    if (cascade.term_id) return u.term_id === cascade.term_id;
    if (cascade.grade_id || cascade.subject_id) {
      const allowedTerms = new Set(termOptionsBase.map(t => t.id));
      return allowedTerms.has(u.term_id);
    }
    return true;
  });

  const selectedUnit = units.find(u => u.id === form.unit_id);
  const selectedTerm = selectedUnit ? terms.find(t => t.id === selectedUnit.term_id) : null;
  const selectedSubject = selectedTerm ? subjects.find(s => s.id === selectedTerm.subject_id) : null;
  const selectedGrade = selectedTerm ? grades.find(g => g.id === selectedTerm.grade_id) : null;
  const selectedStage = selectedGrade ? stages.find(st => st.id === selectedGrade.stage_id) : null;

  const pathPreview = [selectedStage, selectedGrade, selectedSubject, selectedTerm, selectedUnit]
    .map(x => x ? (x.name || x.name_en || x.title || x.title_en || x.code) : null)
    .filter(Boolean);

  const autoGenerate = () => {
    const prefix = form.unit_id
      ? 'lesson-' + form.unit_id.replace(/^unit-/, '')
      : (cascade.grade_id && cascade.subject_id)
        ? 'lesson-' + cascade.grade_id.replace(/^grade-/, 'g') + '-' + cascade.subject_id.replace(/^sub-/, '')
        : 'lesson';
    const base = prefix;
    crud('lessons').list({}).then(existing => {
      const used = new Set((existing || []).map(l => l.id));
      let n = 1;
      while (used.has(`${base}-${n}`)) n++;
      setManualId(`${base}-${n}`);
      setForm(f => ({
        ...f,
        code: f.code || `l${n}`,
        title_en: f.title_en || `Lesson ${n}`,
        title_ar: f.title_ar || `الدرس ${n}`,
      }));
    }).catch(() => {});
  };

  const doCreate = async (idToUse) => {
    try {
      // term_id must be resolved — either from the picked unit, or directly
      // from the cascade dropdown (Term). Without it, the lesson has no subject.
      const selectedUnitObj = units.find(u => u.id === form.unit_id);
      const resolvedTermId = selectedUnitObj?.term_id || cascade.term_id || null;
      if (!resolvedTermId) {
        toast.error('Pick a Term (or a Unit) — subject is required');
        setLoading(false);
        return;
      }
      const body = {
        id: idToUse,
        unit_id: form.unit_id || null,
        term_id: resolvedTermId,
        code: form.code || idToUse.replace('lesson-', ''),
        title_en: form.title_en || null,
        title_ar: form.title_ar || null,
        title_ku: form.title_ku || null,
        estimated_minutes: form.estimated_minutes,
        rank_order: form.rank_order,
        status: 'draft',
      };
      const created = await crud('lessons').create(body);
      console.log('[NewLessonModal] create returned:', created);
      toast.success('Lesson created — opening studio');
      nav(`/curriculum/lessons/${created?.id || idToUse}/content`);
      onClose();
    } catch (e) {
      toast.error(e.response?.data?.error || 'Create failed');
      setLoading(false);
    }
  };

  const save = async () => {
    if (!form.title_en && !form.title_ar && !form.title_ku) return toast.error('Enter at least one title');
    if (!manualId) return toast.error('Click "Auto" or type an ID');
    const selectedUnitObj = units.find(u => u.id === form.unit_id);
    const resolvedTermId = selectedUnitObj?.term_id || cascade.term_id || null;
    if (!resolvedTermId) return toast.error('Pick a Term — subject is required');

    console.log('[NewLessonModal] save clicked, manualId =', manualId);
    setLoading(true);
    try {
      const existing = await crud('lessons').get(manualId).catch((err) => {
        console.log('[NewLessonModal] get() threw:', err?.response?.status, err?.message);
        return null;
      });
      console.log('[NewLessonModal] existing =', existing);
      // Only a REAL lesson object (with matching id) triggers the dialog.
      const isRealLesson = existing && typeof existing === 'object' && existing.id === manualId;
      if (isRealLesson) {
        const all = await crud('lessons').list({}).catch(() => []);
        const used = new Set((all || []).map(l => l.id));
        let nextFree = `${manualId}-2`;
        let n = 2;
        while (used.has(nextFree)) { n++; nextFree = `${manualId}-${n}`; }
        setCollision({ lessonId: manualId, existingLesson: existing, nextFreeId: nextFree });
        setLoading(false);
        return;
      }
      await doCreate(manualId);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Create failed');
      setLoading(false);
    }
  };

  const handleOpenExisting = () => {
    const id = collision.lessonId;
    setCollision(null);
    nav(`/curriculum/lessons/${id}/content`);
    onClose();
  };

  const handleCreateAsNew = async () => {
    const newId = collision.nextFreeId;
    setCollision(null);
    setLoading(true);
    await doCreate(newId);
  };

  const handleChangeManually = () => {
    setCollision(null);
    setLoading(false);
    setTimeout(() => idInputRef.current?.focus(), 50);
  };

  const handleCancelCollision = () => {
    setCollision(null);
    setLoading(false);
  };

  const label = (n) => n.name || n.name_en || n.title || n.title_en || n.code || n.id;

  const idStatusBadge = () => {
    if (idStatus === 'checking') return <span className="text-xs text-zinc-400">checking…</span>;
    if (idStatus === 'available') return <span className="text-xs text-emerald-600">✓ available</span>;
    if (idStatus === 'taken') return <span className="text-xs text-red-600">✗ already used</span>;
    return null;
  };

  return (
    <>
      <div className="fixed inset-0 z-[9999] bg-black/40 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
          <div className="p-5 border-b border-zinc-200">
            <h3 className="font-semibold text-lg">{t('admin.auto.new_lesson')}</h3>
            <p className="text-xs text-zinc-500 mt-0.5">{t('admin.auto.creates_a_blank_draft_lesson_you_can_add_content_in_the_stud')}</p>
          </div>

          <div className="p-5 space-y-4">
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.stage')}</label>
                  <select
                    value={cascade.stage_id}
                    onChange={(e) => setCascadeAndReset('stage_id', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm"
                  >
                    <option value="">— all —</option>
                    {stages.map(st => <option key={st.id} value={st.id}>{label(st)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.grade')}</label>
                  <select
                    value={cascade.grade_id}
                    onChange={(e) => setCascadeAndReset('grade_id', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm"
                  >
                    <option value="">— all —</option>
                    {gradeOptions.map(g => <option key={g.id} value={g.id}>{label(g)}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.subject')}</label>
                  <select
                    value={cascade.subject_id}
                    onChange={(e) => setCascadeAndReset('subject_id', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm"
                  >
                    <option value="">— all —</option>
                    {subjectOptions.map(sub => <option key={sub.id} value={sub.id}>{label(sub)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.term')}</label>
                  <select
                    value={cascade.term_id}
                    onChange={(e) => setCascadeAndReset('term_id', e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm"
                  >
                    <option value="">— all —</option>
                    {termOptionsBase.map(t => <option key={t.id} value={t.id}>{label(t)}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.unit')}</label>
                <select
                  value={form.unit_id}
                  onChange={(e) => setForm({ ...form, unit_id: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 bg-white text-sm"
                >
                  <option value="">— بدون وحدة / No unit —</option>
                  {unitOptions.map(u => <option key={u.id} value={u.id}>{label(u)}</option>)}
                </select>
              </div>

              {pathPreview.length > 0 && (
                <div className="flex items-center flex-wrap gap-1 text-xs text-zinc-500 pt-1">
                  {pathPreview.map((p, i) => (
                    <span key={i} className="flex items-center gap-1">
                      <span className="px-2 py-0.5 rounded bg-zinc-100">{p}</span>
                      {i < pathPreview.length - 1 && <span>›</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.lesson_id')}</label>
              <div className="flex items-center gap-2">
                <input
                  ref={idInputRef}
                  type="text"
                  value={manualId}
                  onChange={(e) => setManualId(e.target.value)}
                  placeholder="lesson-g1-arabic-2-1-1"
                  className="flex-1 h-10 px-3 rounded-lg border border-zinc-200 text-sm font-mono"
                />
                <button
                  type="button"
                  onClick={autoGenerate}
                  disabled={!form.unit_id && !(cascade.grade_id && cascade.subject_id)}
                  className="px-3 h-10 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-sm font-medium disabled:opacity-40 shrink-0"
                >{t('admin.auto.auto')}</button>
              </div>
              <div className="mt-1 h-4">{idStatusBadge()}</div>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.title_pick_language')}</label>
              <div className="flex gap-1.5 mb-2">
                {['ar', 'en', 'ku'].map(L => (
                  <button
                    key={L}
                    type="button"
                    onClick={() => setActiveTitleLang(L)}
                    className={
                      'flex-1 h-9 rounded-lg border text-sm font-medium transition-colors ' +
                      (activeTitleLang === L
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50')
                    }
                  >
                    {L === 'ar' ? 'ع Arabic' : L === 'en' ? 'EN English' : 'KU کوردی'}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={form['title_' + activeTitleLang] || ''}
                onChange={(e) => setForm({ ...form, ['title_' + activeTitleLang]: e.target.value })}
                placeholder={
                  activeTitleLang === 'ar' ? 'سورة الفاتحة' :
                  activeTitleLang === 'en' ? 'Surah Al-Fatihah' :
                  'سورەتی فاتیحە'
                }
                dir={activeTitleLang === 'ar' || activeTitleLang === 'ku' ? 'rtl' : 'ltr'}
                className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
              />
              <p className="mt-1 text-xs text-zinc-500">{t('admin.auto.fill_at_least_one_language_others_can_be_added_later_in_the_')}</p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.code')}</label>
                <input
                  type="text"
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="l1"
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm font-mono"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.minutes')}</label>
                <input
                  type="number"
                  value={form.estimated_minutes}
                  onChange={(e) => setForm({ ...form, estimated_minutes: +e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-700 block mb-1">{t('admin.auto.order')}</label>
                <input
                  type="number"
                  value={form.rank_order}
                  onChange={(e) => setForm({ ...form, rank_order: +e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-zinc-200 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-zinc-200 flex items-center justify-end gap-2 bg-zinc-50 rounded-b-2xl">
            <button onClick={onClose} className="px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-sm">
              Cancel
            </button>
            {(() => {
              const selectedUnitObj = units.find(u => u.id === form.unit_id);
              const resolvedTermId = selectedUnitObj?.term_id || cascade.term_id || null;
              const canCreate = !loading && manualId && resolvedTermId;
              return (
                <button
                  onClick={save}
                  disabled={!canCreate}
                  title={!resolvedTermId ? 'Pick a Term first' : ''}
                  className="px-5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? 'Creating…' : 'Create & edit content'}
                </button>
              );
            })()}
          </div>
        </div>
      </div>

      {collision && (
        <div className="fixed inset-0 z-[10000] bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl">
            <div className="p-5 border-b border-zinc-200">
              <h3 className="font-semibold text-lg">{t('admin.auto.lesson_id_already_exists')}</h3>
            </div>
            <div className="p-5 space-y-4 text-sm">
              <p>
                The ID{' '}
                <span className="font-mono text-xs bg-zinc-100 px-1.5 py-0.5 rounded">
                  {collision.lessonId}
                </span>{' '}
                is already taken.
              </p>
              {collision.existingLesson && (
                <div className="rounded-lg border border-zinc-200 p-3 text-xs space-y-1 bg-zinc-50">
                  <div className="text-zinc-500">{t('admin.auto.existing_lesson')}</div>
                  <div className="font-medium text-sm">
                    {collision.existingLesson.title_en || collision.existingLesson.title_ar || '(no title)'}
                  </div>
                  <div className="text-zinc-500">{t('admin.auto.unit')}<span className="font-mono">{collision.existingLesson.unit_id}</span>
                  </div>
                </div>
              )}
              <p className="text-zinc-600">{t('admin.auto.what_would_you_like_to_do')}</p>
            </div>
            <div className="p-5 border-t border-zinc-200 space-y-2">
              <button
                onClick={handleOpenExisting}
                className="w-full px-4 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700"
              >{t('admin.auto.open_the_existing_lesson')}</button>
              <button
                onClick={handleCreateAsNew}
                className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-medium"
              >{t('admin.auto.create_new_as')}<span className="font-mono">{collision.nextFreeId}</span>
              </button>
              <button
                onClick={handleChangeManually}
                className="w-full px-4 py-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-medium"
              >{t('admin.auto.change_the_id_manually')}</button>
              <button
                onClick={handleCancelCollision}
                className="w-full px-4 py-2 rounded-lg text-zinc-500 text-xs hover:text-zinc-800"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
