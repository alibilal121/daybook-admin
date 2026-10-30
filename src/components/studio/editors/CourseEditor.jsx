import { adminText, useAdminText } from "../../../i18n/adminText";
import { forwardRef, useEffect, useImperativeHandle, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Loader2, Download, Eye, EyeOff, BookOpen, Library, Copy, Plus,
  ArrowUp, ArrowDown, Trash2, Pencil, Check, X,
} from 'lucide-react';
import api from '../../../api/client';
import { useLocale } from '../../../contexts/LocaleContext';

const CourseEditor = forwardRef(function CourseEditor(
  { courseId, onChanged, onSelectUnit },
  ref
) {
  useAdminText();

  const { t } = useLocale();
  const [course, setCourse] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showNewUnit, setShowNewUnit] = useState(false);
  const [unitForm, setUnitForm] = useState({
    id: '', title: '', description: '', order_number: 1, vocab_count: 0,
  });

  const load = useCallback(async () => {
    if (!courseId) return;
    setLoading(true);
    try {
      const [cRes, uRes] = await Promise.all([
        api.get(`/admin/learning/courses/${courseId}`),
        api.get(`/admin/learning/courses/${courseId}/units`),
      ]);
      setCourse(cRes.data);
      setUnits(uRes.data || []);
    } catch {
      toast.error(adminText(t('admin.studio.createFailed')));
    } finally {
      setLoading(false);
    }
  }, [courseId, t]);

  useEffect(() => { load(); }, [load]);
  useImperativeHandle(ref, () => ({ refresh: load }), [load]);

  // ── Save course ────────────────────────────────────────────────────
  const saveCourse = async () => {
    setSaving(true);
    try {
      await api.put(`/admin/learning/courses/${courseId}`, course);
      toast.success(adminText(t('admin.studio.courseUpdated')));
      setEditing(false);
      onChanged?.();
    } catch {
      toast.error(adminText(t('admin.studio.createFailed')));
    } finally {
      setSaving(false);
    }
  };

  // ── Publish / unpublish ────────────────────────────────────────────
  const togglePublish = async () => {
    const next = course.is_published ? 0 : 1;
    const label = next ? t('admin.studio.published') : t('admin.studio.draft');
    if (!confirm(adminText(`${label} "${course.name}"?`))) return;
    try {
      await api.put(`/admin/learning/courses/${courseId}`, { ...course, is_published: next });
      toast.success(adminText(label));
      await load();
      onChanged?.();
    } catch { toast.error(adminText(t('admin.studio.createFailed'))); }
  };

  // ── Add unit ───────────────────────────────────────────────────────
  const addUnit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/learning/units', { ...unitForm, course_id: courseId });
      toast.success(adminText(t('admin.studio.unitAdded')));
      setShowNewUnit(false);
      setUnitForm({ id: '', title: '', description: '', order_number: units.length + 1, vocab_count: 0 });
      await load();
      onChanged?.();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || t('admin.studio.createFailed')));
    }
  };

  // ── Delete unit ────────────────────────────────────────────────────
  const deleteUnit = async (id, title) => {
    if (!confirm(adminText(t('admin.studio.confirmDeleteUnit', { title })))) return;
    try {
      await api.delete(`/admin/learning/units/${id}`);
      toast.success(adminText(t('admin.studio.delete')));
      await load();
      onChanged?.();
    } catch { toast.error(adminText(t('admin.studio.createFailed'))); }
  };

  // ── Reorder units ──────────────────────────────────────────────────
  const moveUnit = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= units.length) return;
    const next = [...units];
    [next[index], next[target]] = [next[target], next[index]];
    setUnits(next);
    try {
      await api.post(`/admin/learning/courses/${courseId}/units/reorder`, {
        order: next.map(u => u.id),
      });
    } catch { toast.error(adminText(t('admin.studio.createFailed'))); load(); }
  };

  // ── Duplicate course ───────────────────────────────────────────────
  const duplicate = async () => {
    const newId = prompt(adminText(t('admin.studio.duplicatePromptId')));
    if (!newId) return;
    const newName = prompt(adminText(t('admin.studio.duplicatePromptName')));
    if (!newName) return;
    try {
      await api.post(`/admin/learning/courses/${courseId}/duplicate`, {
        new_id: newId, new_name: newName,
      });
      toast.success(adminText(t('admin.studio.courseDuplicated')));
      onChanged?.();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || t('admin.studio.createFailed')));
    }
  };

  // ── Export course ──────────────────────────────────────────────────
  const exportCourse = async () => {
    try {
      const r = await api.get(`/admin/learning/courses/${courseId}/export`);
      const blob = new Blob([JSON.stringify(r.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${courseId}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error(adminText(t('admin.studio.createFailed')));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin mr-2" /> {t('admin.studio.loadingCourses')}
      </div>
    );
  }

  if (!course) {
    return (
      <div className="text-center py-20 text-zinc-400 text-sm">
        {t('admin.studio.unitNotFound')}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-50/50 p-6">
      <div className="max-w-3xl mx-auto space-y-5">

        {/* Header actions bar */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/learning/courses/${courseId}/preview`}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-xs font-medium hover:bg-amber-100"
            >
              <Eye size={12} /> {t('admin.studio.previewAsStudent')}
            </Link>
            <Link
              to={`/learning/courses/${courseId}/vocabulary`}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium hover:bg-emerald-100"
            >
              <BookOpen size={12} /> {t('admin.studio.vocabulary')}
            </Link>
            <Link
              to={`/learning/courses/${courseId}/stories`}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-violet-50 text-violet-700 border border-violet-200 text-xs font-medium hover:bg-violet-100"
            >
              <Library size={12} /> {t('admin.studio.stories')}
            </Link>
            <button
              onClick={duplicate}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-zinc-50 text-zinc-700 border border-zinc-200 text-xs font-medium hover:bg-zinc-100"
            >
              <Copy size={12} /> {t('admin.studio.duplicate')}
            </button>
            <button
              onClick={togglePublish}
              className={`inline-flex items-center gap-1.5 px-3 h-8 rounded-lg border text-xs font-medium ${
                course.is_published
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
              }`}
            >
              {course.is_published ? <Eye size={12} /> : <EyeOff size={12} />}
              {course.is_published ? t('admin.studio.published') : t('admin.studio.draft')}
            </button>
          </div>
          <button
            onClick={exportCourse}
            className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
          >
            <Download size={12} /> {t('admin.studio.export')}
          </button>
        </div>

        {/* Course card */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="space-y-3">
                  <input
                    value={course.name || ''}
                    onChange={e => setCourse({ ...course, name: e.target.value })}
                    placeholder={adminText(t('admin.studio.courseName'))}
                    className="w-full h-10 px-3 border border-zinc-200 rounded-lg text-sm font-semibold"
                  />
                  <textarea
                    value={course.description || ''}
                    onChange={e => setCourse({ ...course, description: e.target.value })}
                    placeholder={adminText(t('admin.studio.description'))}
                    rows={2}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-lg text-sm resize-none"
                  />
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      value={course.language || ''}
                      onChange={e => setCourse({ ...course, language: e.target.value })}
                      placeholder={adminText(t('admin.studio.language'))}
                      className="h-9 px-3 border border-zinc-200 rounded-lg text-sm"
                    />
                    <input
                      value={course.level || ''}
                      onChange={e => setCourse({ ...course, level: e.target.value })}
                      placeholder={adminText(t('admin.studio.level'))}
                      className="h-9 px-3 border border-zinc-200 rounded-lg text-sm"
                    />
                    <input
                      value={course.icon || ''}
                      onChange={e => setCourse({ ...course, icon: e.target.value })}
                      placeholder={adminText(t('admin.studio.icon'))}
                      className="h-9 px-3 border border-zinc-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="text-4xl">{course.icon || '📘'}</div>
                    <div className="min-w-0">
                      <h2 className="text-xl font-bold text-zinc-900 truncate">{course.name}</h2>
                      <div className="text-xs text-zinc-500">
                        {course.language} · {course.level}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-600 mt-2">
                    {course.description || <em className="text-zinc-400">{t('admin.studio.noDescription')}</em>}
                  </p>
                </>
              )}
            </div>
            <div className="shrink-0 flex items-center gap-2">
              {editing ? (
                <>
                  <button
                    onClick={saveCourse}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />} {t('admin.studio.save')}
                  </button>
                  <button
                    onClick={() => { setEditing(false); load(); }}
                    className="p-2 rounded-lg border border-zinc-200 hover:bg-zinc-50"
                  >
                    <X size={14} className="text-zinc-500" />
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="inline-flex items-center gap-1.5 px-3 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-50"
                >
                  <Pencil size={12} /> {t('admin.studio.editCourse')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Units */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-zinc-700">
              {t('admin.studio.unitsHeader')} <span className="text-zinc-400 font-normal">({units.length})</span>
            </h3>
            <button
              onClick={() => setShowNewUnit(v => !v)}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
            >
              <Plus size={12} /> {t('admin.studio.addUnit')}
            </button>
          </div>

          {/* Add unit form */}
          {showNewUnit && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/30 p-4 mb-3">
              <form onSubmit={addUnit} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input required placeholder={adminText(t('admin.studio.unitIdPlaceholder'))} value={unitForm.id}
                  onChange={e => setUnitForm({ ...unitForm, id: e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <input required placeholder={adminText(t('admin.studio.title'))} value={unitForm.title}
                  onChange={e => setUnitForm({ ...unitForm, title: e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <input type="number" placeholder={adminText(t('admin.studio.order'))} value={unitForm.order_number}
                  onChange={e => setUnitForm({ ...unitForm, order_number: +e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <input type="number" placeholder={adminText(t('admin.studio.vocabCount'))} value={unitForm.vocab_count}
                  onChange={e => setUnitForm({ ...unitForm, vocab_count: +e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <textarea placeholder={adminText(t('admin.studio.descriptionOptional'))} value={unitForm.description}
                  onChange={e => setUnitForm({ ...unitForm, description: e.target.value })}
                  rows={2}
                  className="md:col-span-2 px-3 py-2 border border-zinc-200 rounded-lg text-sm bg-white resize-none" />
                <div className="md:col-span-2 flex gap-2">
                  <button type="submit" className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700">
                    <Check size={12} /> {t('admin.studio.create')}
                  </button>
                  <button type="button" onClick={() => setShowNewUnit(false)}
                    className="px-4 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-xs">
                    {t('admin.studio.cancel')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Units list */}
          {units.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-zinc-200 bg-white p-10 text-center">
              <p className="text-sm text-zinc-500">{t('admin.studio.noUnits')}</p>
              <p className="text-xs text-zinc-400 mt-1">{t('admin.studio.clickAddUnit')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {units.map((u, index) => (
                <div key={u.id} className="rounded-xl border border-zinc-200 bg-white p-3 flex items-center gap-3">
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      onClick={() => moveUnit(index, -1)}
                      disabled={index === 0}
                      className="p-1 rounded hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowUp size={12} className="text-zinc-500" />
                    </button>
                    <button
                      onClick={() => moveUnit(index, 1)}
                      disabled={index === units.length - 1}
                      className="p-1 rounded hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowDown size={12} className="text-zinc-500" />
                    </button>
                  </div>

                  <div className="w-10 h-10 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center font-bold shrink-0">
                    {u.order_number ?? '#'}
                  </div>

                  <button
                    onClick={() => onSelectUnit?.({ id: u.id, data: u })}
                    className="flex-1 min-w-0 text-start"
                  >
                    <div className="font-semibold text-zinc-800 truncate">{u.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {t('admin.studio.lessonsCount', { n: u.lesson_count ?? 0 })} · {t('admin.studio.wordsCount', { n: u.vocab_count ?? 0 })}
                    </div>
                  </button>

                  <button
                    onClick={() => deleteUnit(u.id, u.title)}
                    className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 shrink-0"
                    title={adminText(t('admin.studio.delete'))}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
});

export default CourseEditor;
