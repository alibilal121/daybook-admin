import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { BookOpen, ScrollText } from 'lucide-react';

export default function CoursesList() {
  const { t } = useLocale();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    id: '', language: '', name: '', description: '',
    icon: '📚', level: 'Beginner', is_published: true,
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/learning/courses', { params: { search } });
      setCourses(res.data);
    } catch (e) { toast.error('Failed to load courses'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/learning/courses', form);
      toast.success('Course created');
      setShowNew(false);
      setForm({ id: '', language: '', name: '', description: '', icon: '📚', level: 'Beginner', is_published: true });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}" and all its units/lessons/exercises?`)) return;
    try {
      await api.delete(`/admin/learning/courses/${id}`);
      toast.success('Course deleted');
      load();
    } catch { toast.error('Failed to delete'); }
  };

  const handleTogglePublish = async (course) => {
    try {
      await api.put(`/admin/learning/courses/${course.id}`, {
        is_published: !course.is_published,
      });
      toast.success(course.is_published ? 'Unpublished' : 'Published');
      load();
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-extrabold tracking-tight">{t('common.courses')}</h2>
        <button
          onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
        >
          + Add Course
        </button>
      </div>

      <div className="mb-4">
        <input
          type="text"
          placeholder="Search courses…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-80 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('admin.courses.new')}</h3>
          <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={t('admin.auto.course_id_e_g_german_basics')} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={t('admin.auto.language_e_g_german')} value={form.language}
              onChange={e => setForm({ ...form, language: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={t('admin.auto.name_e_g_german_starter')} value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder="Icon (emoji, e.g. 🇩🇪)" value={form.icon}
              onChange={e => setForm({ ...form, icon: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={form.level}
              onChange={e => setForm({ ...form, level: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              <option>{t('learning.level.beginner')}</option><option>{t('learning.level.intermediate')}</option><option>{t('learning.level.advanced')}</option>
            </select>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_published}
                onChange={e => setForm({ ...form, is_published: e.target.checked })} />
              <span>{t('admin.courses.publishImmediately')}</span>
            </label>
            <textarea placeholder={t('admin.auto.description')} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" disabled={saving}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {saving ? 'Creating…' : 'Create'}
              </button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div>Loading…</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(c => (
            <div key={c.id} className="bg-white rounded-2xl border border-line p-5">
              <div className="flex items-start gap-3 mb-3">
                <div className="text-3xl">{c.icon}</div>
                <div className="flex-1 min-w-0">
                  <Link to={`/learning/courses/${c.id}`}
                    className="block font-semibold text-lg truncate hover:text-blue-600">
                    {c.name}
                  </Link>
                  <div className="text-xs text-slate">{c.language} · {c.level}</div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  c.is_published ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-slate'
                }`}>
                  {c.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
              <p className="text-sm text-slate line-clamp-2 mb-3 min-h-[2.5rem]">
                {c.description || 'No description'}
              </p>
              <div className="flex gap-3 text-xs text-slate mb-3">
                <span className="inline-flex items-center gap-1"><BookOpen size={13} /> {c.unit_count} units</span>
                <span className="inline-flex items-center gap-1"><ScrollText size={13} /> {c.lesson_count} lessons</span>
              </div>
              <div className="flex gap-2 pt-3 border-t">
                <Link to={`/learning/courses/${c.id}`}
                  className="flex-1 text-center bg-blue-50 text-blue-700 py-2 rounded-lg hover:bg-blue-100 text-sm">
                  Open
                </Link>
                <button onClick={() => handleTogglePublish(c)}
                  className="px-3 py-2 rounded-lg bg-zinc-50 text-ink hover:bg-zinc-100 text-sm">
                  {c.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button onClick={() => handleDelete(c.id, c.name)}
                  className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm">
                  Delete
                </button>
              </div>
            </div>
          ))}
          {courses.length === 0 && !loading && (
            <div className="col-span-full text-center text-slate py-12">
              No courses yet. Click "Add Course" to get started.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
