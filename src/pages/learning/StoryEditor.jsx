import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function StoryEditor() {
  const { t } = useLocale();
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    id: '', title: '', description: '', difficulty: 1, xp_reward: 30,
    cover_image_url: '', is_published: true,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, sRes] = await Promise.all([
        api.get(`/admin/learning/courses/${courseId}`),
        api.get(`/admin/learning/stories/course/${courseId}`),
      ]);
      setCourse(cRes.data);
      setStories(sRes.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [courseId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const id = form.id || `story_${Date.now()}`;
      await api.post('/admin/learning/stories', { ...form, id, course_id: courseId });
      toast.success('Story created');
      setShowNew(false);
      setForm({ id: '', title: '', description: '', difficulty: 1, xp_reward: 30, cover_image_url: '', is_published: true });
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this story and all its lines?')) return;
    try {
      await api.delete(`/admin/learning/stories/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div>Loading…</div>;

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/learning" className="hover:text-blue-600">{t('common.learning')}</Link>
        <span className="mx-2">/</span>
        <Link to={`/learning/courses/${courseId}`} className="hover:text-blue-600">
          {course?.name}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{t('common.stories')}</span>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2">{t('common.stories')}</PageTitle>
          <p className="text-sm text-slate">Dialogue-based learning for {course?.name}</p>
        </div>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + New Story
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.story.new')}</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={t('admin.auto.story_id_e_g_story_1')} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={t('admin.auto.title')} value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea placeholder={t('admin.auto.description')} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <input placeholder={t('admin.auto.cover_image_url')} value={form.cover_image_url}
              onChange={e => setForm({ ...form, cover_image_url: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.difficulty_1_5')} value={form.difficulty}
              onChange={e => setForm({ ...form, difficulty: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.xp_reward')} value={form.xp_reward}
              onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_published}
                onChange={e => setForm({ ...form, is_published: e.target.checked })} />
              <span>{t('common.published')}</span>
            </label>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{t('admin.auto.create_story')}</button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{t('common.cancel')}</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stories.map(s => (
          <div key={s.id} className="bg-white rounded-2xl border border-line overflow-hidden">
            {s.cover_image_url && (
              <img src={s.cover_image_url} alt={s.title} className="w-full h-32 object-cover" />
            )}
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">{s.title}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  s.is_published ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-slate'
                }`}>
                  {s.is_published ? 'Live' : 'Draft'}
                </span>
              </div>
              <p className="text-sm text-slate line-clamp-2 mb-3 min-h-[2.5rem]">
                {s.description || 'No description'}
              </p>
              <div className="text-xs text-slate mb-3">
                {s.line_count} lines · {s.xp_reward} XP
              </div>
              <div className="flex gap-2">
                <Link to={`/learning/stories/${s.id}`}
                  className="flex-1 text-center bg-blue-50 text-blue-700 py-2 rounded-lg hover:bg-blue-100 text-sm">{t('admin.auto.edit_lines')}</Link>
                <button onClick={() => handleDelete(s.id)}
                  className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
        {stories.length === 0 && !showNew && (
          <div className="col-span-full bg-white rounded-2xl border border-line p-12 text-center text-slate">
            No stories yet. Click "+ New Story" to add one.
          </div>
        )}
      </div>
    </div>
  );
}
