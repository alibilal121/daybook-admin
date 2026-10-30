import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../api/client';

const TYPES = [
  { v: 'multiple-choice', label: 'Multiple Choice', icon: '🔘' },
  { v: 'fill-blank',      label: 'Fill in the Blank', icon: '✏️' },
  { v: 'true-false',      label: 'True / False',     icon: '✔️' },
  { v: 'match',           label: 'Match Pairs',      icon: '🔗' },
  { v: 'word-order',      label: 'Word Order',       icon: '🔀' },
  { v: 'listening',       label: 'Listening',        icon: '🎧' },
  { v: 'speaking',        label: 'Speaking',         icon: '🎤' },
  // ── Games (self-graded) ──
  { v: 'unscramble',      label: 'Letter Scramble',  icon: '🔤' },
  { v: 'sentence-builder', label: 'Sentence Builder', icon: '🧱' },
  { v: 'word-guess',      label: 'Word Guess',       icon: '❤️' },
  { v: 'word-search',     label: 'Word Search',      icon: '🔎' },
  { v: 'crossword',       label: 'Crossword',        icon: '✖️' },
  { v: 'spin-wheel',      label: 'Spin the Wheel',   icon: '🎡' },
];

// Types that are "games" (self-graded — no Check button)
const GAME_TYPES = ['unscramble', 'sentence-builder', 'word-guess', 'word-search', 'crossword', 'spin-wheel'];
// Types that use flat options[] of strings
const STRING_OPTIONS_TYPES = ['multiple-choice', 'match', 'word-order', 'fill-blank', 'word-search', 'spin-wheel'];
// Types that use options[] of {answer, clue} objects
const OBJECT_OPTIONS_TYPES = ['crossword'];
// Types that use a single correct_answer string (no options list)
const ANSWER_ONLY_TYPES = ['unscramble', 'sentence-builder', 'word-guess'];

function parseOptions(opts) {
  if (!opts) return [];
  if (Array.isArray(opts)) return opts;
  try { const p = JSON.parse(opts); return Array.isArray(p) ? p : []; }
  catch { return []; }
}

export default function LessonExercises() {
  useAdminText();

  const { t } = useLocale();
  const { lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [lRes, eRes] = await Promise.all([
        api.get(`/admin/learning/lessons/${lessonId}`).catch(() => ({ data: null })),
        api.get(`/admin/learning/lessons/${lessonId}/exercises`).catch(() => ({ data: [] })),
      ]);
      setLesson(lRes.data);
      setExercises(eRes.data || []);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [lessonId]);

  const handleDelete = async (id) => {
    if (!confirm(adminText('Delete this exercise?'))) return;
    try {
      await api.delete(`/admin/learning/exercises/${id}`);
      toast.success(adminText('Deleted')); load();
    } catch { toast.error(adminText('Failed')); }
  };

  const handleSave = async (data) => {
    try {
      if (editing?.id) {
        await api.put(`/admin/learning/exercises/${editing.id}`, data);
        toast.success(adminText('Updated'));
      } else {
        await api.post(`/admin/learning/lessons/${lessonId}/exercises`, data);
        toast.success(adminText('Created'));
      }
      setEditing(null); load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to save'));
    }
  };

  if (loading) return <div className="p-8 text-center text-slate">{adminText("Loading…")}</div>;

  return (
    <div>
      

      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <PageTitle contextual as="h1" className="text-2xl font-extrabold tracking-tight text-ink">{headingLabel(adminText(" Exercises — "))}{headingLabel(lesson?.title || lessonId)}
          </PageTitle>
          <p className="text-sm text-slate">
            {exercises.length}{adminText(" exercise")}{exercises.length === 1 ? '' : 's'}
          </p>
        </div>
        <button
          onClick={() => setEditing({})}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold"
        >{actionLabel(adminText(" + New Exercise "))}</button>

        <Link
          to={`/learning/lessons/${lessonId}/preview`}
          className="bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg font-semibold"
        >{adminText(" 👁️ Preview as User ")}</Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* List */}
        <div className="space-y-3">
          {exercises.length === 0 ? (
            <div className="bg-white rounded-2xl border border-line p-10 text-center border-2 border-dashed border-line">
              <div className="text-5xl mb-3">📝</div>
              <div className="font-bold text-ink">{t('admin.auto.no_exercises_yet')}</div>
              <div className="text-sm text-slate mt-1">{adminText("Click + New Exercise")}</div>
            </div>
          ) : (
            exercises.map((ex, i) => {
              const t = TYPES.find(x => x.v === ex.type) || TYPES[0];
              const isEditing = editing?.id === ex.id;
              return (
                <div key={ex.id} className={`bg-white rounded-2xl border border-line p-4 border-2 transition ${isEditing ? 'border-blue-500' : 'border-transparent hover:border-line'}`}>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-zinc-400">#{i + 1}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 font-semibold">
                        {t.icon} {adminText(t.label)}
                      </span>
                      {ex.xp_reward && <span className="text-xs text-amber-600 font-semibold">+{ex.xp_reward}{adminText(" XP")}</span>}
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setEditing(ex)}
                        className="text-xs px-3 py-1 rounded bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold">{actionLabel(adminText(" Edit "))}</button>
                      <button onClick={() => handleDelete(ex.id)}
                        className="text-xs px-3 py-1 rounded bg-rose-50 text-rose-700 hover:bg-rose-100 font-semibold">
                        ✕
                      </button>
                    </div>
                  </div>
                  <div className="font-medium text-ink text-sm mb-2 line-clamp-2">{ex.question}</div>
                  {ex.image_url && <img src={ex.image_url} alt="" className="w-20 h-20 rounded border object-cover mb-2" />}
                  {parseOptions(ex.options).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {parseOptions(ex.options).slice(0, 4).map((opt, j) => (
                        <span key={j} className={`text-xs px-2 py-1 rounded ${opt === ex.correct_answer ? 'bg-green-100 text-green-800 font-semibold' : 'bg-zinc-100 text-ink'}`}>
                          {opt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Editor */}
        <div className="lg:sticky lg:top-4 h-fit">
          {editing ? (
            <ExerciseEditor exercise={editing} onSave={handleSave} onCancel={() => setEditing(null)} />
          ) : (
            <div className="bg-white rounded-2xl border border-line p-8 text-center border-2 border-dashed border-line">
              <div className="text-5xl mb-3">✏️</div>
              <div className="font-bold text-ink">{t('admin.auto.select_an_exercise')}</div>
              <div className="text-sm text-slate mt-1">{adminText("Or click ")}<strong>{adminText("+ New Exercise")}</strong></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Crossword entries editor: options = [{answer, clue}, ...] ──
function CrosswordEntriesEditor({ value, onChange }) {
  useAdminText();

  const { t } = useLocale();
  const list = Array.isArray(value) ? value : [];
  const update = (i, k, v) => onChange(list.map((e, j) => j === i ? { ...e, [k]: v } : e));
  const add = () => onChange([...list, { answer: '', clue: '' }]);
  const rm = (i) => onChange(list.filter((_, j) => j !== i));
  return (
    <div className="space-y-2">
      {list.map((entry, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input type="text" value={entry.answer || ''} onChange={(e) => update(i, 'answer', e.target.value)}
            placeholder={adminText(t('admin.auto.answer'))} className="w-32 px-2 py-1.5 border rounded text-sm font-mono uppercase" />
          <input type="text" value={entry.clue || ''} onChange={(e) => update(i, 'clue', e.target.value)}
            placeholder={adminText(t('admin.auto.clue_what_does_it_mean'))} className="flex-1 px-2 py-1.5 border rounded text-sm" />
          {list.length > 1 && (
            <button type="button" onClick={() => rm(i)} className="text-rose-500 text-lg leading-none">×</button>
          )}
        </div>
      ))}
      <button type="button" onClick={add} className="text-xs text-blue-600 hover:text-blue-800 font-semibold">{actionLabel(adminText(" + Add word "))}</button>
    </div>
  );
}

// ── Sentences/Words editor: options = [{text, hint} or {word, hint}] ──
function SentenceListEditor({ value, onChange, wordKey = 'text' }) {
  useAdminText();

  const { t } = useLocale();
  const list = Array.isArray(value) ? value : [];
  const update = (i, k, v) => onChange(list.map((e, j) => j === i ? { ...e, [k]: v } : e));
  const add = () => onChange([...list, { [wordKey]: '', hint: '' }]);
  const rm = (i) => onChange(list.filter((_, j) => j !== i));
  return (
    <div className="space-y-2">
      {list.map((entry, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input type="text" value={entry[wordKey] || ''} onChange={(e) => update(i, wordKey, e.target.value)}
            placeholder={adminText(wordKey === 'word' ? 'Word' : 'Sentence')} className="flex-1 px-2 py-1.5 border rounded text-sm" />
          <input type="text" value={entry.hint || ''} onChange={(e) => update(i, 'hint', e.target.value)}
            placeholder={adminText(t('admin.auto.hint_optional'))} className="flex-1 px-2 py-1.5 border rounded text-sm" />
          {list.length > 1 && (
            <button type="button" onClick={() => rm(i)} className="text-rose-500 text-lg leading-none">×</button>
          )}
        </div>
      ))}
      <button type="button" onClick={add} className="text-xs text-blue-600 hover:text-blue-800 font-semibold">{actionLabel(adminText(" + Add "))}{actionLabel(wordKey === 'word' ? adminText('word') : adminText('sentence'))}
      </button>
    </div>
  );
}

function ExerciseEditor({ exercise, onSave, onCancel }) {
  useAdminText();

  const { t } = useLocale();
  const initialOpts = parseOptions(exercise.options);
  const initialType = exercise.type || 'multiple-choice';
  const initialMeta = (typeof exercise.metadata === 'string'
    ? (() => { try { return JSON.parse(exercise.metadata); } catch { return {}; } })()
    : (exercise.metadata || {}));

  // Different games expect different default option shapes
  const defaultOptions = (() => {
    if (initialOpts.length > 0) return initialOpts;
    if (initialType === 'crossword') return [{ answer: '', clue: '' }, { answer: '', clue: '' }];
    if (initialType === 'word-search') return ['', '', ''];
    if (initialType === 'spin-wheel') return ['', '', ''];
    if (initialType === 'word-guess') return [{ word: '', hint: '' }];
    if (initialType === 'sentence-builder') return [{ text: '', hint: '' }];
    if (initialType === 'unscramble') return ['', ''];
    return ['', '', '', ''];
  })();

  const [form, setForm] = useState({
    type: initialType,
    question: exercise.question || '',
    options: defaultOptions,
    correct_answer: exercise.correct_answer || '',
    image_url: exercise.image_url || '',
    audio_url: exercise.audio_url || '',
    hint: exercise.hint || '',
    difficulty: exercise.difficulty || 1,
    xp_reward: exercise.xp_reward || 5,
    metadata: initialMeta,
  });

  const updateMeta = (patch) => setForm(f => ({ ...f, metadata: { ...f.metadata, ...patch } }));
  const [saving, setSaving] = useState(false);

  const update = (k, v) => setForm({ ...form, [k]: v });
  const updateOpt = (i, v) => { const o = [...form.options]; o[i] = v; setForm({ ...form, options: o }); };
  const addOpt = () => { if (form.options.length < 6) setForm({ ...form, options: [...form.options, ''] }); };
  const rmOpt = (i) => { if (form.options.length > 2) setForm({ ...form, options: form.options.filter((_, idx) => idx !== i) }); };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.question.trim()) return toast.error(adminText('Question required'));
    const needsAnswer = !['crossword', 'word-search', 'spin-wheel'].includes(form.type);
    if (needsAnswer && !form.correct_answer.trim()) return toast.error(adminText('Mark a correct answer'));
    setSaving(true);
    try {
      const cleanOptions = form.options.filter(o => {
        if (typeof o === 'string') return o.trim();
        if (o && typeof o === 'object') return Object.values(o).some(v => v && String(v).trim());
        return false;
      });
      await onSave({ ...form, options: cleanOptions, metadata: form.metadata });
    } finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-line p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b">
        <h2 className="font-bold text-lg text-ink">
          {headingLabel(exercise.id ? adminText('Edit Exercise') : adminText('New Exercise'))}
        </h2>
        <button type="button" onClick={onCancel} className="text-zinc-400 hover:text-ink text-2xl leading-none">×</button>
      </div>

      {/* Type */}
      <div>
        <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.type')}</label>
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map(t => (
            <button key={t.v} type="button" onClick={() => update('type', t.v)}
              className={`text-xs px-2 py-2 rounded-lg border-2 font-semibold transition ${
                form.type === t.v ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-line hover:border-gray-300'
              }`}>
              <div className="text-lg mb-0.5">{t.icon}</div>
              <div>{adminText(t.label)}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Question */}
      <div>
        <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.question')}</label>
        <textarea value={form.question} onChange={e => update('question', e.target.value)}
          rows={3} placeholder={adminText("e.g. Which one is 'hello'?")}
          className="w-full px-3 py-2 border rounded-lg text-sm focus:border-blue-500 outline-none" />
      </div>

      {/* Image URL */}
      <div>
        <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.image_url_optional')}</label>
        <input type="text" value={form.image_url} onChange={e => update('image_url', e.target.value)}
          placeholder={adminText("https://…")}
          className="w-full px-3 py-2 border rounded-lg text-xs font-mono" />
        {form.image_url && <img src={form.image_url} alt="" className="w-20 h-20 rounded mt-2 object-cover" />}
      </div>

      {/* Audio URL */}
      <div>
        <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.audio_url_optional')}</label>
        <input type="text" value={form.audio_url} onChange={e => update('audio_url', e.target.value)}
          placeholder={adminText("https://…")}
          className="w-full px-3 py-2 border rounded-lg text-xs font-mono" />
      </div>

      {/* ── Answer-only games: unscramble, sentence-builder, word-guess ── */}
      {ANSWER_ONLY_TYPES.includes(form.type) && (
        <div className="space-y-3 rounded-xl border-2 border-indigo-100 bg-indigo-50/40 p-4">
          <div className="text-xs font-bold uppercase text-indigo-700">
            {form.type === 'unscramble' && adminText('🔤 The word to unscramble')}
            {form.type === 'sentence-builder' && adminText('🧱 The correct sentence')}
            {form.type === 'word-guess' && adminText('❤️ The word to guess')}
          </div>
          <input
            type="text"
            value={form.correct_answer}
            onChange={e => update('correct_answer', e.target.value)}
            placeholder={adminText(form.type === 'sentence-builder' ? 'e.g. I go to school every day' : 'e.g. النظام')}
            dir="auto"
            className="w-full px-3 py-2 border rounded-lg text-base font-semibold" />
          {form.type === 'word-guess' && (
            <div>
              <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.hearts_tries_allowed')}</label>
              <input
                type="number" min="1" max="12"
                value={form.metadata?.lives || 6}
                onChange={e => updateMeta({ lives: +e.target.value })}
                className="w-24 px-3 py-2 border rounded-lg text-sm" />
            </div>
          )}
          <p className="text-[11px] text-indigo-700">
            {form.type === 'unscramble' && adminText('The letters of this word will be shuffled for the student.')}
            {form.type === 'sentence-builder' && adminText('The words of this sentence will be shuffled for the student.')}
            {form.type === 'word-guess' && adminText('The student guesses this word letter by letter.')}
          </p>
        </div>
      )}

      {/* ── Word-search / Spin-wheel: flat list of strings ── */}
      {['word-search', 'spin-wheel'].includes(form.type) && (
        <div className="space-y-3 rounded-xl border-2 border-teal-100 bg-teal-50/40 p-4">
          <div className="text-xs font-bold uppercase text-teal-700">
            {form.type === 'word-search' && adminText('🔎 Words to find in the grid')}
            {form.type === 'spin-wheel' && adminText('🎡 Wheel segments')}
          </div>
          <SentenceListEditor
            value={form.options.map(s => typeof s === 'string' ? { text: s, hint: '' } : s)}
            onChange={(list) => setForm(f => ({ ...f, options: list.map(x => x.text) }))}
            wordKey="text" />
          {form.type === 'word-search' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.grid_size')}</label>
                <input type="number" min="6" max="16"
                  value={form.metadata?.size || 10}
                  onChange={e => updateMeta({ size: +e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm" />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox"
                    checked={!!form.metadata?.allowReverse}
                    onChange={e => updateMeta({ allowReverse: e.target.checked })}
                    className="h-4 w-4" />{t('admin.auto.allow_backwards_harder')}</label>
              </div>
            </div>
          )}
          {form.type === 'spin-wheel' && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox"
                checked={!!form.metadata?.removeAfterSpin}
                onChange={e => updateMeta({ removeAfterSpin: e.target.checked })}
                className="h-4 w-4" />{t('admin.auto.remove_each_segment_after_it_is_picked')}</label>
          )}
        </div>
      )}

      {/* ── Crossword: list of {answer, clue} ── */}
      {OBJECT_OPTIONS_TYPES.includes(form.type) && (
        <div className="space-y-3 rounded-xl border-2 border-amber-100 bg-amber-50/40 p-4">
          <div className="text-xs font-bold uppercase text-amber-700">{adminText("✖️ Crossword words + clues")}</div>
          <CrosswordEntriesEditor
            value={form.options}
            onChange={(list) => setForm(f => ({ ...f, options: list }))} />
          <p className="text-[11px] text-amber-700">{t('admin.auto.words_need_shared_letters_to_cross_each_other_the_grid_is_bu')}</p>
        </div>
      )}

      {/* ── Classic options list (multiple-choice etc.) ── */}
      {['multiple-choice', 'match', 'word-order', 'fill-blank'].includes(form.type) && (
        <div>
          <label className="block text-xs font-semibold text-slate uppercase mb-1">{adminText("Options (click ✓ for correct)")}</label>
          <div className="space-y-2">
            {form.options.map((opt, i) => (
              <div key={i} className="flex items-center gap-2">
                <button type="button" onClick={() => update('correct_answer', opt)}
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center text-xs font-bold transition shrink-0 ${
                    form.correct_answer === opt && opt ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 text-zinc-400'
                  }`}>✓</button>
                <input type="text" value={opt} onChange={e => updateOpt(i, e.target.value)}
                  placeholder={adminText(`Option ${i + 1}`)}
                  className="flex-1 px-3 py-2 border rounded-lg text-sm" />
                {form.options.length > 2 && (
                  <button type="button" onClick={() => rmOpt(i)} className="text-rose-500 text-lg leading-none">×</button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={addOpt} className="mt-2 text-xs text-blue-600 hover:text-blue-800 font-semibold">{actionLabel(adminText("+ Add option"))}</button>
        </div>
      )}

      {/* True/False */}
      {form.type === 'true-false' && (
        <div>
          <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.correct_answer')}</label>
          <div className="flex gap-2">
            {['true', 'false'].map(v => (
              <button key={v} type="button" onClick={() => update('correct_answer', v)}
                className={`flex-1 py-2 rounded-lg border-2 font-semibold capitalize ${
                  form.correct_answer === v ? 'border-green-500 bg-green-50 text-green-700' : 'border-line'
                }`}>{actionLabel(v)}</button>
            ))}
          </div>
        </div>
      )}

      {/* Hint + Difficulty + XP */}
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.hint')}</label>
          <input type="text" value={form.hint} onChange={e => update('hint', e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.difficulty')}</label>
          <input type="number" min="1" max="5" value={form.difficulty}
            onChange={e => update('difficulty', +e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate uppercase mb-1">{adminText("XP")}</label>
          <input type="number" min="0" value={form.xp_reward}
            onChange={e => update('xp_reward', +e.target.value)}
            className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
      </div>

      {/* Live Preview */}
      <div>
        <label className="block text-xs font-semibold text-slate uppercase mb-1">{t('admin.auto.preview')}</label>
        <div className="bg-white rounded-xl border border-line p-4">
          <div className="flex items-start gap-2 mb-3">
            <div className="text-3xl">🦉</div>
            <div className="bg-white border border-line rounded-xl px-3 py-2 text-sm font-bold text-ink flex-1">
              {form.question || adminText('Your question…')}
            </div>
          </div>
          {form.image_url && <img src={form.image_url} alt="" className="w-24 h-24 object-cover rounded-lg mx-auto mb-3" />}
          {form.options.filter(o => o).length > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {form.options.filter(o => o).map((opt, i) => (
                <div key={i} className={`rounded-xl border-2 border-b-4 p-3 text-sm font-bold ${
                  opt === form.correct_answer ? 'border-green-400 bg-green-50 text-green-700' : 'border-line'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span>{opt}</span>
                    <span className="text-xs text-zinc-400 font-mono">{i + 1}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-2 border-t">
        <button type="submit" disabled={saving}
          className="flex-1 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-lg font-semibold disabled:opacity-50">
          {actionLabel(saving ? adminText('Saving…') : exercise.id ? adminText('💾 Save') : adminText('✨ Create'))}
        </button>
        <button type="button" onClick={onCancel}
          className="px-5 py-3 rounded-lg bg-zinc-100 hover:bg-gray-200 font-semibold">{actionLabel(t('admin.auto.cancel'))}</button>
      </div>
    </form>
  );
}
