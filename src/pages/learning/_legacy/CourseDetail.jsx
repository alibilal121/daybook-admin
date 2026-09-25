import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { Download, Eye, BookOpen, Library, Copy } from 'lucide-react';
import { toast } from 'react-toastify';

export default function CourseDetail() {
  const { t } = useLocale();
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({
    id: '', title: '', description: '', order_number: 1, vocab_count: 0,
  });

  const load = async () => {
    setLoading(true);
    try {
      const [cRes, uRes] = await Promise.all([
        api.get(`/admin/learning/courses/${courseId}`),
        api.get(`/admin/learning/courses/${courseId}/units`),
      ]);
      setCourse(cRes.data);
      setUnits(uRes.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [courseId]);

  const handleSaveCourse = async () => {
    setSaving(true);
    try {
      await api.put(`/admin/learning/courses/${courseId}`, course);
      toast.success('Course updated');
      setEditing(false);
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const handleAddUnit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/learning/units', { ...form, course_id: courseId });
      toast.success('Unit added');
      setShowNew(false);
      setForm({ id: '', title: '', description: '', order_number: 1, vocab_count: 0 });
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  const handleDeleteUnit = async (id, title) => {
    if (!confirm(`Delete unit "${title}"?`)) return;
    try {
      await api.delete(`/admin/learning/units/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Failed'); }
  };

  const handleMoveUnit = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= units.length) return;
    const newUnits = [...units];
    [newUnits[index], newUnits[target]] = [newUnits[target], newUnits[index]];
    setUnits(newUnits);
    try {
      await api.post(`/admin/learning/courses/${courseId}/units/reorder`, {
        order: newUnits.map(u => u.id),
      });
      toast.success('Reordered');
      load();
    } catch { toast.error('Failed to reorder'); }
  };

  const handleDuplicate = async () => {
    const newId = prompt('New course ID (e.g. french-basics-v2):');
    if (!newId) return;
    const newName = prompt('New course name:');
    if (!newName) return;
    try {
      await api.post(`/admin/learning/courses/${courseId}/duplicate`, {
        new_id: newId,
        new_name: newName,
      });
      toast.success('Course duplicated!');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  if (loading) return <div>Loading…</div>;
  if (!course) return <div>{t('admin.course.notFound')}</div>;


  const handleExport = async () => {
    try {
      const res = await api.get(`/admin/learning/courses/${courseId}/export`);
      const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${courseId}-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Course exported');
    } catch (err) {
      toast.error('Export failed');
    }
  };

  return (
    <div>
      <div className="text-sm text-slate mb-4">
        <Link to="/learning" className="hover:text-blue-600">{t('common.learning')}</Link>
        <span className="mx-2">/</span>
        <Link to="/learning/courses" className="hover:text-blue-600">{t('common.courses')}</Link>
        <span className="mx-2">/</span>
        <span className="text-ink">{course.name}</span>
      </div>

      {/* Top actions */}
      <div className="flex justify-end gap-2 mb-4">
        <Link to={`/learning/courses/${courseId}/preview`}
          className="px-3 py-2 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 text-sm">
          <Eye size={14} className="inline -mt-0.5 me-1" /> Preview as Student
        </Link>
        <Link to={`/learning/courses/${courseId}/vocabulary`}
          className="px-3 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 text-sm">
          <BookOpen size={14} className="inline -mt-0.5 me-1" /> Vocabulary
        </Link>
        <Link to={`/learning/courses/${courseId}/stories`}
          className="px-3 py-2 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 text-sm">
          <Library size={14} className="inline -mt-0.5 me-1" /> Stories
        </Link>
        <button onClick={handleDuplicate}
          className="px-3 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200 text-sm">
          <Copy size={14} className="inline -mt-0.5 me-1" /> Duplicate
        </button>
      </div>

      {/* Course info */}
      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <div className="flex items-start gap-4 mb-4">
          <div className="text-5xl">{course.icon}</div>
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input className="w-full px-3 py-2 border rounded-lg" value={course.name}
                  onChange={e => setCourse({ ...course, name: e.target.value })} />
                <input className="w-full px-3 py-2 border rounded-lg" value={course.language}
                  onChange={e => setCourse({ ...course, language: e.target.value })} />
                <textarea className="w-full px-3 py-2 border rounded-lg" rows={2} value={course.description || ''}
                  onChange={e => setCourse({ ...course, description: e.target.value })} />
                <div className="flex gap-2 items-center flex-wrap">
                  <input className="w-20 px-3 py-2 border rounded-lg" value={course.icon}
                    onChange={e => setCourse({ ...course, icon: e.target.value })} />
                  <select className="px-3 py-2 border rounded-lg" value={course.level}
                    onChange={e => setCourse({ ...course, level: e.target.value })}>
                    <option>{t('learning.level.beginner')}</option><option>{t('learning.level.intermediate')}</option><option>{t('learning.level.advanced')}</option>
                  </select>
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={course.is_published}
                      onChange={e => setCourse({ ...course, is_published: e.target.checked })} />
                    Published
                  </label>
                </div>
                <div className="flex gap-2 items-center flex-wrap">
                  <label className="flex items-center gap-2">
                    <input type="checkbox" checked={course.is_free}
                      onChange={e => setCourse({ ...course, is_free: e.target.checked, price: e.target.checked ? 0 : course.price })} />
                    <span className="text-sm font-medium">{t('admin.course.free')}</span>
                  </label>
                  {!course.is_free && (
                    <>
                      <input type="number" step="0.01" min="0" placeholder={t('admin.auto.price')}
                        value={course.price || 0}
                        onChange={e => setCourse({ ...course, price: parseFloat(e.target.value) || 0 })}
                        className="w-28 px-3 py-2 border rounded-lg" />
                      <select value={course.currency || 'USD'}
                        onChange={e => setCourse({ ...course, currency: e.target.value })}
                        className="px-3 py-2 border rounded-lg">
                        <option>USD</option><option>EUR</option><option>GBP</option><option>IQD</option>
                      </select>
                    </>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={handleSaveCourse} disabled={saving}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button onClick={() => { setEditing(false); load(); }}
                    className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{t('common.cancel')}</button>
                </div>
              </div>
            ) : (
              <>
                <h1 className="text-2xl font-extrabold tracking-tight">{course.name}</h1>
        <button
          onClick={handleExport}
          className="ml-3 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg font-semibold text-sm"
          title={t('admin.auto.download_as_json')}
        >
          <Download size={14} /> Export
        </button>
                <div className="text-sm text-slate mb-2">{course.language} · {course.level}</div>
                <p className="text-ink text-sm">{course.description}</p>
              </>
            )}
          </div>
          {!editing && (
            <button onClick={() => setEditing(true)}
              className="px-3 py-2 rounded-lg bg-zinc-50 hover:bg-zinc-100 text-sm">{t('admin.auto.edit_course')}</button>
          )}
        </div>
      </div>

      {/* Units */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">{t('admin.course.units')}</h2>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
          + Add Unit
        </button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">{t('admin.course.newUnit')}</h3>
          <form onSubmit={handleAddUnit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={t('admin.auto.unit_id_e_g_french_unit_1')} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={t('admin.auto.title')} value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.order')} value={form.order_number}
              onChange={e => setForm({ ...form, order_number: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={t('admin.auto.vocab_count')} value={form.vocab_count}
              onChange={e => setForm({ ...form, vocab_count: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea placeholder={t('admin.auto.description')} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{t('admin.auto.add_unit')}</button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{t('common.cancel')}</button>
            </div>
          </form>
        </div>
      )}

      <div className="space-y-3">
        {units.map((u, index) => (
          <div key={u.id} className="bg-white rounded-2xl border border-line p-4 flex items-center gap-4">
            <div className="flex flex-col gap-1">
              <button onClick={() => handleMoveUnit(index, -1)} disabled={index === 0}
                className="px-2 py-0.5 text-xs rounded bg-zinc-100 hover:bg-gray-200 disabled:opacity-30">
                ↑
              </button>
              <button onClick={() => handleMoveUnit(index, 1)} disabled={index === units.length - 1}
                className="px-2 py-0.5 text-xs rounded bg-zinc-100 hover:bg-gray-200 disabled:opacity-30">
                ↓
              </button>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              {u.order_number}
            </div>
            <div className="flex-1">
              <Link to={`/learning/units/${u.id}`} className="font-semibold hover:text-blue-600">
                {u.title}
              </Link>
              <div className="text-xs text-slate">{u.lesson_count} lessons · {u.vocab_count} words</div>
            </div>
            <Link to={`/learning/units/${u.id}`}
              className="px-3 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-sm">{t('admin.auto.manage')}</Link>
            <button onClick={() => handleDeleteUnit(u.id, u.title)}
              className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-sm">
              Delete
            </button>
          </div>
        ))}
        {units.length === 0 && !showNew && (
          <div className="bg-white rounded-2xl border border-line p-8 text-center text-slate">{t('admin.auto.no_units_yet')}</div>
        )}
      </div>
    </div>
  );
}
