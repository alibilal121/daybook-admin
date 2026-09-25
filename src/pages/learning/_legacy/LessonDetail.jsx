import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { Sparkles, Settings } from 'lucide-react';
import { toast } from 'react-toastify';

const EXERCISE_TYPES = [
  { value: 'multiple-choice', label: 'Multiple Choice' },
  { value: 'fill-blank', label: 'Fill in the Blank' },
  { value: 'true-false', label: 'True / False' },
  { value: 'listening', label: 'Listening' },
  { value: 'speaking', label: 'Speaking' },
  { value: 'match', label: 'Matching Pairs' },
  { value: 'word-order', label: 'Word Order' },
];

export default function LessonDetail() {
  const { t } = useLocale();
  const { lessonId } = useParams();
  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);

  const emptyForm = {
    id: '', type: 'multiple-choice', question: '', correct_answer: '',
    options: '', // comma-separated in UI, converted to array
    hint: '', difficulty: 1, xp_reward: 5,
    image_url: '', audio_url: '', video_url: '',
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const [lRes, eRes] = await Promise.all([
        api.get(`/admin/learning/lessons/${lessonId}`),
        api.get(`/admin/learning/lessons/${lessonId}/exercises`),
      ]);
      setLesson(lRes.data);
      setExercises(eRes.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [lessonId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const payload = { ...form, lesson_id: lessonId };
    if (form.options && form.options.trim()) {
      payload.options = form.options.split(',').map(s => s.trim()).filter(Boolean);
    } else {
      payload.options = null;
    }
    try {
      await api.post('/admin/learning/exercises', payload);
      toast.success('Exercise added');
      setShowNew(false);
      setForm(emptyForm);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this exercise?')) return;
    try {
      await api.delete(`/admin/learning/exercises/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div>Loading…</div>;
  if (!lesson) return <div>{t('learning.lesson.notFound')}</div>;

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/learning" className="hover:text-blue-600">{t('common.learning')}</Link>
        <span className="mx-2">/</span>
        <Link to="/learning/courses" className="hover:text-blue-600">{t('common.courses')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{lesson.title}</span>
      </div>

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">{lesson.title}</h1>

        <div className="inline-flex items-center gap-2 ml-4">
          <Link
            to={`/learning/lessons/${lessonId}/studio`}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-semibold text-sm"
          >
            <Sparkles size={14} /> Open in Studio
          </Link>
          <Link
            to={`/learning/lessons/${lessonId}/exercises`}
            className="inline-flex items-center gap-1.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 px-3 py-2 rounded-lg text-sm"
            title="Legacy simple editor"
          >
            <Settings size={13} /> Simple
          </Link>
        </div>
        <p className="text-slate text-sm mt-1">{lesson.description}</p>
        <div className="text-xs text-slate mt-2">
          {lesson.type} · {lesson.xp_reward} XP · ~{lesson.estimated_time} min
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Exercises ({exercises.length})</h2>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + Add Exercise
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.lesson.newExercise')}</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={t('admin.auto.exercise_id_e_g_fr_ex_1_1')} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              {EXERCISE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <textarea required placeholder={t('admin.auto.question')} value={form.question}
              onChange={e => setForm({ ...form, question: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />

            {/* Options only for multiple-choice, true-false, listening */}
            {(form.type === 'multiple-choice' || form.type === 'listening' || form.type === 'true-false') && (
              <textarea placeholder='Options (comma-separated, e.g. "Hello,Goodbye,Thanks")'
                value={form.options}
                onChange={e => setForm({ ...form, options: e.target.value })}
                className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            )}

            <input required placeholder={t('admin.auto.correct_answer')} value={form.correct_answer}
              onChange={e => setForm({ ...form, correct_answer: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={t('admin.auto.hint')} value={form.hint}
              onChange={e => setForm({ ...form, hint: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.difficulty_1_5')} value={form.difficulty}
              onChange={e => setForm({ ...form, difficulty: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.xp_reward')} value={form.xp_reward}
              onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />

            {/* Media URLs */}
            <input placeholder={t('admin.auto.image_url')} value={form.image_url}
              onChange={e => setForm({ ...form, image_url: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={t('admin.auto.audio_url')} value={form.audio_url}
              onChange={e => setForm({ ...form, audio_url: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={t('admin.auto.video_url')} value={form.video_url}
              onChange={e => setForm({ ...form, video_url: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" />

            <div className="md:col-span-2 text-xs text-slate">{t('admin.auto.tip_upload_files_in_the')}<Link to="/learning/media" className="text-blue-600 underline">{t('learning.lesson.mediaLibrary')}</Link> first, then paste the URL here.
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{t('admin.auto.add_exercise')}</button>
              <button type="button" onClick={() => { setShowNew(false); setForm(emptyForm); }}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{t('common.cancel')}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {exercises.map(ex => (
          <div key={ex.id} className="bg-white rounded-2xl border border-line p-4">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{ex.type}</span>
                  <span className="text-xs text-slate">Difficulty {ex.difficulty}</span>
                  <span className="text-xs text-slate">{ex.xp_reward} XP</span>
                </div>
                <div className="font-medium">{ex.question}</div>
                <div className="text-sm text-green-700 mt-1">✓ {ex.correct_answer}</div>
                {ex.image_url && <img src={ex.image_url} alt="" className="mt-2 h-20 rounded" />}
                {ex.audio_url && <audio controls src={ex.audio_url} className="mt-2 h-8" />}
              </div>
              <button onClick={() => handleDelete(ex.id)}
                className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm">
                Delete
              </button>
            </div>
          </div>
        ))}
        {exercises.length === 0 && !showNew && (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-slate">{t('admin.auto.no_exercises_yet')}</div>
        )}
      </div>
    </div>
  );
}
