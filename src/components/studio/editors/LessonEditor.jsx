import { adminText, useAdminText } from "../../../i18n/adminText";
import {
  forwardRef, useEffect, useImperativeHandle, useState, useCallback,
} from 'react';
import { toast } from 'react-toastify';
import { useLocale } from '../../../contexts/LocaleContext';
import { Loader2, Eye, EyeOff, FileText } from 'lucide-react';

import TypePaletteBar from '../canvas/TypePaletteBar';
import LessonCanvas from '../canvas/LessonCanvas';
import ExercisePreview from '../canvas/preview/ExercisePreview';

import {
  getLesson, getExercises, bulkSave, parseOptions, emptyExercise,
} from '../../../api/languageStudio';

const LessonEditor = forwardRef(function LessonEditor(
  { lessonId, onMetaChange, onSaved },
  ref
) {
  useAdminText();

  const { t } = useLocale();
  const [lesson, setLesson] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [loading, setLoading] = useState(true);

  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);

  const [showPreview, setShowPreview] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!lessonId) return;
    setLoading(true);
    setDirty(false);
    setLastSaved(null);
    setActiveIndex(0);
    Promise.all([
      getLesson(lessonId).catch(() => null),
      getExercises(lessonId).catch(() => []),
    ])
      .then(([l, exs]) => {
        setLesson(l);
        setExercises((exs || []).map(e => ({ ...e, options: parseOptions(e.options) })));
      })
      .catch(() => toast.error(adminText(t('admin.studio.createFailed'))))
      .finally(() => setLoading(false));
  }, [lessonId]);

  useEffect(() => {
    onMetaChange?.({ dirty, saving, lastSaved });
  }, [dirty, saving, lastSaved, onMetaChange]);

  const save = useCallback(async () => {
    if (!dirty || saving || !lessonId) return;
    setSaving(true);
    try {
      const res = await bulkSave(lessonId, exercises);
      setLastSaved(new Date());
      setDirty(false);
      toast.success(adminText(`Saved — ${res.created} created, ${res.updated} updated`));
      const exs = await getExercises(lessonId);
      setExercises((exs || []).map(e => ({ ...e, options: parseOptions(e.options) })));
      onSaved?.();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Save failed'));
    } finally {
      setSaving(false);
    }
  }, [dirty, saving, lessonId, exercises, onSaved]);

  useImperativeHandle(ref, () => ({ save }), [save]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (dirty) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  const addExercise = (type) => {
    setExercises(prev => [...prev, emptyExercise(type)]);
    setDirty(true);
  };

  const updateExercise = (index, patch) => {
    setExercises(prev => {
      const next = [...prev];
      next[index] = { ...next[index], ...patch };
      return next;
    });
    setDirty(true);
  };

  const deleteExercise = (index) => {
    if (!confirm(adminText(t('admin.studio.confirmDeleteExercise')))) return;
    setExercises(prev => prev.filter((_, i) => i !== index));
    setDirty(true);
  };

  const moveExercise = (index, delta) => {
    const target = index + delta;
    if (target < 0 || target >= exercises.length) return;
    setExercises(prev => {
      const next = [...prev];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
    setDirty(true);
  };

  const changeType = (index, newType) => {
    updateExercise(index, { type: newType, correct_answer: '', options: [] });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin mr-2" /> {t('admin.studio.loadingLesson')}
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="text-center py-20 text-zinc-400 text-sm">
        {t('admin.studio.lessonNotFound')}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="px-4 py-2.5 border-b border-zinc-200 bg-white flex items-center gap-2 shrink-0">
        <FileText size={14} className="text-sky-500 shrink-0" />
        <span className="text-sm font-semibold text-zinc-800 truncate">{lesson.title}</span>
        {lesson.type && (
          <span className="text-[10px] text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded shrink-0">
            {adminText(lesson.type)}
          </span>
        )}
        <div className="flex-1" />
        <button
          onClick={() => setShowPreview(v => !v)}
          className="p-1.5 rounded-lg hover:bg-zinc-100"
          title={adminText(showPreview ? 'Hide preview' : 'Show preview')}
        >
          {showPreview
            ? <EyeOff size={14} className="text-zinc-500" />
            : <Eye size={14} className="text-zinc-500" />}
        </button>
      </div>

      <TypePaletteBar onAdd={addExercise} />

      <div className="flex-1 flex min-h-0">
        <div className="flex-1 flex flex-col min-h-0">
          <LessonCanvas
            exercises={exercises}
            onUpdate={updateExercise}
            onDelete={deleteExercise}
            onMove={moveExercise}
            onTypeChange={changeType}
          />
        </div>

        {showPreview && (
          <aside className="w-80 shrink-0 border-s border-zinc-200 bg-white overflow-y-auto">
            <div className="p-3 border-b border-zinc-200 flex items-center justify-between">
              <div className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest">
                {t('admin.studio.preview')}
              </div>
              <span className="text-[11px] text-zinc-400">
                {exercises.length}{adminText(" ex. ")}</span>
            </div>
            <div className="p-3">
              {exercises.length === 0 ? (
                <p className="text-xs text-zinc-400 italic">
                  {t('admin.studio.noExercisesHint')}
                </p>
              ) : (
                <>
                  <div className="flex gap-1 flex-wrap mb-3">
                    {exercises.map((ex, i) => (
                      <button
                        key={ex.id || i}
                        onClick={() => setActiveIndex(i)}
                        className={`px-2 h-6 rounded text-[11px] font-medium transition ${
                          activeIndex === i
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                        }`}
                      >
                        #{i + 1}
                      </button>
                    ))}
                  </div>

                  {exercises[activeIndex] && (
                    <ExercisePreview ex={exercises[activeIndex]} />
                  )}
                </>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
});

export default LessonEditor;
