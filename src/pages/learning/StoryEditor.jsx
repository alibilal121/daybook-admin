import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function StoryEditor() {
  useAdminText();

  const { t } = useLocale();
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [publishingId, setPublishingId] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    id: '', title: '', description: '', difficulty: 1, xp_reward: 30,
    cover_image_url: '', title_ar: '', description_ar: '', is_published: false,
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
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [courseId]);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const id = form.id || `story_${Date.now()}`;
      await api.post('/admin/learning/stories', { ...form, id, course_id: courseId });
      toast.success(adminText('Story created'));
      setShowNew(false);
      setForm({ id: '', title: '', description: '', difficulty: 1, xp_reward: 30, cover_image_url: '', is_published: true });
      load();
    } catch (err) { toast.error(adminText(err.response?.data?.error || 'Failed')); }
  };

  const togglePublication = async (story) => {
    if (!story.is_published && Number(story.line_count) === 0) {
      toast.error(adminText('Add at least one story line before publishing.'));
      return;
    }
    setPublishingId(story.id);
    try {
      await api.put(`/admin/learning/stories/${encodeURIComponent(story.id)}`, {
        is_published: !Boolean(story.is_published),
      });
      toast.success(adminText(story.is_published ? 'Story moved to drafts' : 'Story published'));
      await load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Could not update publication'));
    } finally {
      setPublishingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm(adminText('Delete this story and all its lines?'))) return;
    try {
      await api.delete(`/admin/learning/stories/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  if (loading) return <div>{adminText("Loading…")}</div>;

  return (
    <div>
      

      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('common.stories'))}</PageTitle>
          <p className="text-sm text-slate">{adminText("Dialogue-based learning for ")}{course?.name}</p>
        </div>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(adminText(" + New Story "))}</button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('learning.story.new')}</h3>
          <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={adminText(t('admin.auto.story_id_e_g_story_1'))} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={adminText(t('admin.auto.title'))} value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText("Arabic title (optional)")} value={form.title_ar}
              onChange={e => setForm({ ...form, title_ar: e.target.value })}
              className="px-3 py-2 border rounded-lg" dir="auto" />
            <textarea placeholder={adminText("Arabic description (optional)")} value={form.description_ar}
              onChange={e => setForm({ ...form, description_ar: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} dir="auto" />
            <textarea placeholder={adminText(t('admin.auto.description'))} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <input placeholder={adminText(t('admin.auto.cover_image_url'))} value={form.cover_image_url}
              onChange={e => setForm({ ...form, cover_image_url: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={adminText(t('admin.auto.difficulty_1_5'))} value={form.difficulty}
              onChange={e => setForm({ ...form, difficulty: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={adminText(t('admin.auto.xp_reward'))} value={form.xp_reward}
              onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <p className="md:col-span-2 text-xs text-slate rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">{adminText(" New stories start as drafts. Add dialogue lines first, then publish from the story list. ")}</p>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(t('admin.auto.create_story'))}</button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('common.cancel'))}</button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {stories.map(s => (
          <div key={s.id} className="bg-white rounded-2xl border border-line overflow-hidden">
            {s.cover_image_url && (
              <img src={s.cover_image_url} alt={adminText(s.title)} className="w-full h-32 object-cover" />
            )}
            <div className="p-4">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold">{s.title}</h3>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  s.is_published ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-slate'
                }`}>
                  {s.is_published ? adminText('Live') : adminText('Draft')}
                </span>
              </div>
              <p className="text-sm text-slate line-clamp-2 mb-3 min-h-[2.5rem]">
                {s.description || adminText('No description')}
              </p>
              <div className="text-xs text-slate mb-3">
                {s.line_count}{adminText(" lines · ")}{s.xp_reward}{adminText(" XP ")}</div>
              <div className="flex gap-2">
                <button type="button" onClick={() => togglePublication(s)}
                  disabled={publishingId === s.id || (!s.is_published && Number(s.line_count) === 0)}
                  className="px-3 py-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 disabled:opacity-40 text-sm">
                  {actionLabel(publishingId === s.id ? adminText('Saving…') : s.is_published ? adminText('Unpublish') : adminText('Publish'))}
                </button>
                <Link to={`/learning/stories/${s.id}`}
                  className="flex-1 text-center bg-blue-50 text-blue-700 py-2 rounded-lg hover:bg-blue-100 text-sm">{t('admin.auto.edit_lines')}</Link>
                <button onClick={() => handleDelete(s.id)}
                  className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm">{actionLabel(adminText(" Delete "))}</button>
              </div>
            </div>
          </div>
        ))}
        {stories.length === 0 && !showNew && (
          <div className="col-span-full bg-white rounded-2xl border border-line p-12 text-center text-slate">{adminText(" No stories yet. Click \"+ New Story\" to add one. ")}</div>
        )}
      </div>
    </div>
  );
}
