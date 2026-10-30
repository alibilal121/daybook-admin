import { adminText, useAdminText } from "../../../i18n/adminText";
import { forwardRef, useEffect, useImperativeHandle, useState, useCallback } from 'react';
import { toast } from 'react-toastify';
import {
  Loader2, Plus, ArrowUp, ArrowDown, Trash2, Sparkles, Check, BookOpen,
} from 'lucide-react';
import api from '../../../api/client';
import { useLocale } from '../../../contexts/LocaleContext';
import GuidebookModal from '../modals/GuidebookModal';

const UnitEditor = forwardRef(function UnitEditor(
  { unitId, onChanged, onSelectLesson },
  ref
) {
  useAdminText();

  const { t } = useLocale();
  const [unit, setUnit] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [guidebook, setGuidebook] = useState(null);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [form, setForm] = useState({
    id: '', title: '', description: '', order_number: 1,
    type: 'regular', xp_reward: 10, estimated_time: 5,
  });

  const load = useCallback(async () => {
    if (!unitId) return;
    setLoading(true);
    try {
      const [uRes, lRes, gRes] = await Promise.all([
        api.get(`/admin/learning/units/${unitId}`),
        api.get(`/admin/learning/units/${unitId}/lessons`),
        api.get('/admin/guidebooks').catch(() => ({ data: [] })),
      ]);
      setUnit(uRes.data);
      setLessons(lRes.data || []);
      const g = (gRes.data || []).find(x =>
        (x.unitId || x.unit_id) === unitId
      );
      setGuidebook(g || null);
    } catch {
      toast.error(adminText(t('admin.studio.createFailed')));
    } finally {
      setLoading(false);
    }
  }, [unitId, t]);

  useEffect(() => { load(); }, [load]);
  useImperativeHandle(ref, () => ({ refresh: load }), [load]);

  const addLesson = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/learning/lessons', { ...form, unit_id: unitId });
      toast.success(adminText(t('admin.studio.lessonAdded')));
      setShowNew(false);
      setForm({ id: '', title: '', description: '', order_number: lessons.length + 1, type: 'regular', xp_reward: 10, estimated_time: 5 });
      await load();
      onChanged?.();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || t('admin.studio.createFailed')));
    }
  };

  const deleteLesson = async (id, title) => {
    if (!confirm(adminText(t('admin.studio.confirmDeleteLesson', { title })))) return;
    try {
      await api.delete(`/admin/learning/lessons/${id}`);
      toast.success(adminText(t('admin.studio.delete')));
      await load();
      onChanged?.();
    } catch { toast.error(adminText(t('admin.studio.createFailed'))); }
  };

  const moveLesson = async (index, dir) => {
    const target = index + dir;
    if (target < 0 || target >= lessons.length) return;
    const next = [...lessons];
    [next[index], next[target]] = [next[target], next[index]];
    setLessons(next);
    try {
      await api.post(`/admin/learning/units/${unitId}/lessons/reorder`, {
        order: next.map(l => l.id),
      });
    } catch { toast.error(adminText(t('admin.studio.createFailed'))); load(); }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin mr-2" /> {t('admin.studio.loadingUnit')}
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="text-center py-20 text-zinc-400 text-sm">
        {t('admin.studio.unitNotFound')}
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-zinc-50/50 p-6">
      <div className="max-w-3xl mx-auto space-y-5">

        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-lg">
              {unit.order_number ?? '#'}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-lg font-bold text-zinc-900 truncate">{unit.title}</h2>
              <div className="text-xs text-zinc-500 mt-0.5">
                {t('admin.studio.lessonsCount', { n: unit.lesson_count ?? lessons.length })} · {t('admin.studio.wordsCount', { n: unit.vocab_count ?? 0 })}
              </div>
              {unit.description && (
                <p className="text-sm text-zinc-600 mt-2">{unit.description}</p>
              )}
            </div>
          </div>
        </div>

        {/* Guidebook section */}
        <div className="rounded-xl border border-zinc-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0 flex-1">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                <BookOpen size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">{adminText(" Guidebook ")}</div>
                <div className="mt-0.5">
                  {guidebook ? (
                    <>
                      <div className="font-semibold text-zinc-800 truncate">{guidebook.title}</div>
                      <div className="text-xs text-zinc-500 mt-1">
                        {[
                          guidebook.grammarNotes || guidebook.grammar_notes ? adminText('grammar') : null,
                          guidebook.keyPhrases || guidebook.key_phrases ? adminText('phrases') : null,
                          guidebook.tips ? adminText('tips') : null,
                        ].filter(Boolean).join(' · ') || adminText('empty')}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="font-semibold text-zinc-800">{adminText("No guidebook yet")}</div>
                      <div className="text-xs text-zinc-500 mt-0.5">{adminText(" Grammar rules, key phrases, and tips for this unit. ")}</div>
                    </>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={() => setShowGuideModal(true)}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 shrink-0"
            >
              {guidebook ? adminText('Edit guidebook') : adminText('Create guidebook')}
            </button>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-zinc-700">
              {t('admin.studio.lessonsHeader')} <span className="text-zinc-400 font-normal">({lessons.length})</span>
            </h3>
            <button
              onClick={() => setShowNew(v => !v)}
              className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
            >
              <Plus size={12} /> {t('admin.studio.addLesson')}
            </button>
          </div>

          {showNew && (
            <div className="rounded-xl border border-sky-200 bg-sky-50/30 p-4 mb-3">
              <form onSubmit={addLesson} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input required placeholder={adminText(t('admin.studio.lessonIdPlaceholder'))} value={form.id}
                  onChange={e => setForm({ ...form, id: e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <input required placeholder={adminText(t('admin.studio.title'))} value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <input type="number" placeholder={adminText(t('admin.studio.order'))} value={form.order_number}
                  onChange={e => setForm({ ...form, order_number: +e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <select value={form.type}
                  onChange={e => setForm({ ...form, type: e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white">
                  <option value="regular">{adminText(t('admin.studio.regular'))}</option>
                  <option value="checkpoint">{adminText(t('admin.studio.checkpoint'))}</option>
                  <option value="story">{adminText(t('admin.studio.story'))}</option>
                </select>
                <input type="number" placeholder={adminText(t('admin.studio.xpReward'))} value={form.xp_reward}
                  onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <input type="number" placeholder={adminText(t('admin.studio.estMinutes'))} value={form.estimated_time}
                  onChange={e => setForm({ ...form, estimated_time: +e.target.value })}
                  className="h-9 px-3 border border-zinc-200 rounded-lg text-sm bg-white" />
                <textarea placeholder={adminText(t('admin.studio.descriptionOptional'))} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={2}
                  className="md:col-span-2 px-3 py-2 border border-zinc-200 rounded-lg text-sm bg-white resize-none" />
                <div className="md:col-span-2 flex gap-2">
                  <button type="submit" className="inline-flex items-center gap-1.5 px-4 h-9 rounded-lg bg-sky-600 text-white text-xs font-semibold hover:bg-sky-700">
                    <Check size={12} /> {t('admin.studio.create')}
                  </button>
                  <button type="button" onClick={() => setShowNew(false)}
                    className="px-4 h-9 rounded-lg border border-zinc-200 bg-white text-zinc-700 text-xs">
                    {t('admin.studio.cancel')}
                  </button>
                </div>
              </form>
            </div>
          )}

          {lessons.length === 0 ? (
            <div className="rounded-xl border-2 border-dashed border-zinc-200 bg-white p-10 text-center">
              <p className="text-sm text-zinc-500">{t('admin.studio.noLessons')}</p>
              <p className="text-xs text-zinc-400 mt-1">{t('admin.studio.clickAddLesson')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {lessons.map((l, index) => (
                <div key={l.id} className="rounded-xl border border-zinc-200 bg-white p-3 flex items-center gap-3">
                  <div className="flex flex-col gap-0.5 shrink-0">
                    <button
                      onClick={() => moveLesson(index, -1)}
                      disabled={index === 0}
                      className="p-1 rounded hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowUp size={12} className="text-zinc-500" />
                    </button>
                    <button
                      onClick={() => moveLesson(index, 1)}
                      disabled={index === lessons.length - 1}
                      className="p-1 rounded hover:bg-zinc-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <ArrowDown size={12} className="text-zinc-500" />
                    </button>
                  </div>

                  <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold shrink-0">
                    {l.order_number ?? '#'}
                  </div>

                  <button
                    onClick={() => onSelectLesson?.({ id: l.id, data: l })}
                    className="flex-1 min-w-0 text-start"
                  >
                    <div className="font-semibold text-zinc-800 truncate">{l.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {l.type || t('admin.studio.regular')} · {t('admin.studio.exercisesCount', { n: l.exercise_count ?? 0 })} · {l.xp_reward ?? 10}{adminText(" XP ")}</div>
                  </button>

                  <button
                    onClick={() => onSelectLesson?.({ id: l.id, data: l })}
                    className="inline-flex items-center gap-1.5 px-3 h-8 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 shrink-0"
                  >
                    <Sparkles size={11} />{adminText(" Studio ")}</button>

                  <button
                    onClick={() => deleteLesson(l.id, l.title)}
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

      {showGuideModal && (
        <GuidebookModal
          unitId={unitId}
          unitTitle={unit?.title}
          existing={guidebook}
          onClose={() => setShowGuideModal(false)}
          onSaved={() => { setShowGuideModal(false); load(); }}
        />
      )}
    </div>
  );
});

export default UnitEditor;
