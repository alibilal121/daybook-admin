import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  ChevronRight, ChevronLeft, Sparkles, Layers, ListChecks, Loader2,
} from 'lucide-react';
import api from '../../api/client';

export default function StudioFlow() {
  const { courseId } = useParams();
  const nav = useNavigate();
  const [step, setStep] = useState('units'); // 'units' | 'lessons'
  const [course, setCourse] = useState(null);
  const [units, setUnits] = useState([]);
  const [unit, setUnit] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load course + its units — auto-skip to lessons if there's only 1 unit
  useEffect(() => {
    if (!courseId) return;
    setLoading(true);
    Promise.all([
      api.get(`/admin/learning/courses/${courseId}`).catch(() => null),
      api.get(`/admin/learning/courses/${courseId}/units`).catch(() => []),
    ])
      .then(async ([c, u]) => {
        setCourse(c?.data || null);
        const list = u?.data || [];
        setUnits(list);

        // If the course has exactly one unit, jump straight into its lessons
        if (list.length === 1) {
          const only = list[0];
          setUnit(only);
          setStep('lessons');
          try {
            const r = await api.get(`/admin/learning/units/${only.id}/lessons`);
            setLessons(r.data || []);
          } catch { /* fall through to units view */ }
        }
      })
      .catch(() => toast.error('Failed to load course'))
      .finally(() => setLoading(false));
  }, [courseId]);

  const openUnit = async (u) => {
    setUnit(u);
    setStep('lessons');
    setLoading(true);
    try {
      const r = await api.get(`/admin/learning/units/${u.id}/lessons`);
      setLessons(r.data || []);
    } catch { toast.error('Failed to load lessons'); }
    finally { setLoading(false); }
  };

  const backToUnits = () => {
    setUnit(null);
    setLessons([]);
    setStep('units');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-zinc-400 text-sm">
        <Loader2 size={16} className="animate-spin mr-2" /> Loading…
      </div>
    );
  }

  return (
    <div className="max-w-5xl">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm mb-6 flex-wrap">
        <button
          onClick={() => nav('/learning/exercises')}
          className="text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"
        >
          <ChevronLeft size={14} /> Exercise Editor
        </button>
        {course && (
          <>
            <span className="text-zinc-300">/</span>
            {step === 'units' ? (
              <span className="text-zinc-800 font-medium truncate">{course.name}</span>
            ) : (
              <button
                onClick={backToUnits}
                className="text-zinc-500 hover:text-zinc-900 inline-flex items-center gap-1"
              >
                <ChevronLeft size={12} /> {course.name}
              </button>
            )}
          </>
        )}
        {unit && step === 'lessons' && (
          <>
            <span className="text-zinc-300">/</span>
            <span className="text-zinc-800 font-medium truncate">{unit.title}</span>
          </>
        )}
      </div>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
          <Sparkles size={20} className="text-emerald-600" />
          {step === 'units' ? 'Pick a unit' : 'Pick a lesson'}
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          {step === 'units'
            ? 'Each unit opens its lessons — click Open Studio to edit.'
            : 'Each lesson opens the exercise studio.'}
        </p>
      </div>

      {/* Step 1: units */}
      {step === 'units' && (
        <>
          {units.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
              <Layers size={28} className="mx-auto text-zinc-300 mb-3" />
              <p className="text-sm text-zinc-500">No units in this course.</p>
              <Link to={`/learning/courses/${courseId}`} className="text-emerald-700 text-xs underline mt-2 inline-block">
                Go to course detail →
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {units.map(u => (
                <button
                  key={u.id}
                  onClick={() => openUnit(u)}
                  className="group text-start rounded-xl border border-zinc-200 bg-white p-4 hover:border-emerald-300 hover:bg-emerald-50/30 transition flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-lg bg-violet-100 text-violet-700 flex items-center justify-center font-bold shrink-0">
                    {u.order_number ?? '#'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-zinc-800 truncate">{u.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {u.lesson_count ?? 0} lessons · {u.vocab_count ?? 0} words
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-zinc-300 group-hover:text-emerald-500 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Step 2: lessons */}
      {step === 'lessons' && (
        <>
          {lessons.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
              <ListChecks size={28} className="mx-auto text-zinc-300 mb-3" />
              <p className="text-sm text-zinc-500">No lessons in this unit.</p>
              <Link to={`/learning/units/${unit.id}`} className="text-emerald-700 text-xs underline mt-2 inline-block">
                Go to unit detail →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {lessons.map(l => (
                <div
                  key={l.id}
                  className="rounded-xl border border-zinc-200 bg-white p-3 flex items-center gap-3 hover:border-zinc-300 transition"
                >
                  <div className="w-9 h-9 rounded-lg bg-sky-100 text-sky-700 flex items-center justify-center font-bold shrink-0">
                    {l.order_number ?? '#'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-zinc-800 truncate">{l.title}</div>
                    <div className="text-xs text-zinc-500 mt-0.5">
                      {l.type || 'regular'} · {l.exercise_count ?? 0} exercises · {l.xp_reward ?? 10} XP
                    </div>
                  </div>
                  <Link
                    to={`/learning/lessons/${l.id}/studio`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium shrink-0"
                  >
                    <Sparkles size={13} /> Open Studio
                  </Link>
                  <Link
                    to={`/learning/lessons/${l.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-sm shrink-0"
                  >
                    Settings
                  </Link>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
