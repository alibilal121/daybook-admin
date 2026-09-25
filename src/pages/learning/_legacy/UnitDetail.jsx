import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { ArrowUp, ArrowDown, Sparkles } from 'lucide-react';
import { toast } from 'react-toastify';

export default function UnitDetail() {
  const { t } = useLocale();
  const { unitId } = useParams();
  const [unit, setUnit] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    id: '', title: '', description: '', order_number: 1,
    type: 'regular', xp_reward: 10, estimated_time: 5,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [uRes, lRes] = await Promise.all([
        api.get(`/admin/learning/units/${unitId}`),
        api.get(`/admin/learning/units/${unitId}/lessons`),
      ]);
      setUnit(uRes.data);
      setLessons(lRes.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [unitId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/learning/lessons', { ...form, unit_id: unitId });
      toast.success('Lesson added');
      setShowNew(false);
      setForm({ id: '', title: '', description: '', order_number: 1, type: 'regular', xp_reward: 10, estimated_time: 5 });
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete lesson "${title}"?`)) return;
    try {
      await api.delete(`/admin/learning/lessons/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= lessons.length) return;
    const newLessons = [...lessons];
    [newLessons[index], newLessons[target]] = [newLessons[target], newLessons[index]];
    setLessons(newLessons);
    try {
      await api.post(`/admin/learning/units/${unitId}/lessons/reorder`, {
        order: newLessons.map(l => l.id),
      });
      toast.success('Reordered');
      load();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div>Loading…</div>;
  if (!unit) return <div>{t('learning.unit.notFound')}</div>;

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/learning" className="hover:text-blue-600">{t('common.learning')}</Link>
        <span className="mx-2">/</span>
        <Link to={`/learning/courses/${unit.course_id}`} className="hover:text-blue-600">{t('common.course')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{unit.title}</span>
      </div>

      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h1 className="text-2xl font-extrabold tracking-tight">{unit.title}</h1>
        <p className="text-slate text-sm mt-1">{unit.description}</p>
        <div className="text-xs text-slate mt-2">
          Order #{unit.order_number} · {unit.vocab_count} words
        </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{t('common.lessons')}</h2>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + Add Lesson
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.unit.newLesson')}</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={t('admin.auto.lesson_id')} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={t('admin.auto.title')} value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              <option value="regular">{t('learning.type.regular')}</option>
              <option value="checkpoint">{t('learning.type.checkpoint')}</option>
              <option value="story">{t('learning.type.story')}</option>
            </select>
            <input type="number" placeholder={t('admin.auto.order')} value={form.order_number}
              onChange={e => setForm({ ...form, order_number: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.xp_reward')} value={form.xp_reward}
              onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.est_minutes')} value={form.estimated_time}
              onChange={e => setForm({ ...form, estimated_time: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea placeholder={t('admin.auto.description')} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{t('admin.auto.add_lesson')}</button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{t('common.cancel')}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {lessons.map((l, index) => (
          <div key={l.id} className="bg-white rounded-2xl border border-line p-4 flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <button onClick={() => handleMove(index, -1)} disabled={index === 0}
                className="p-1 rounded bg-zinc-100 hover:bg-gray-200 disabled:opacity-30">
                <ArrowUp size={12} />
              </button>
              <button onClick={() => handleMove(index, 1)} disabled={index === lessons.length - 1}
                className="p-1 rounded bg-zinc-100 hover:bg-gray-200 disabled:opacity-30">
                <ArrowDown size={12} />
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              {l.order_number}
            </div>
            <div className="flex-1">
              <Link to={`/learning/lessons/${l.id}`} className="font-semibold hover:text-blue-600">
                {l.title}
              </Link>
              <div className="text-xs text-slate">
                {l.type} · {l.exercise_count} exercises · {l.xp_reward} XP
              </div>
            </div>
            <Link
              to={`/learning/lessons/${l.id}/studio`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-sm font-medium"
              title="Open the exercise studio"
            >
              <Sparkles size={13} /> Studio
            </Link>
            <Link to={`/learning/lessons/${l.id}`}
              className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm">{t('admin.auto.manage')}</Link>
            <button onClick={() => handleDelete(l.id, l.title)}
              className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm">
              Delete
            </button>
          </div>
        ))}
        {lessons.length === 0 && !showNew && (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-slate">{t('admin.auto.no_lessons_yet')}</div>
        )}
      </div>
    </div>
  );
}
