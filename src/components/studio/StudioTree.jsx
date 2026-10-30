import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  ChevronRight, ChevronDown, BookOpen, Layers, FileText,
  Loader2, Plus, RefreshCw,
} from 'lucide-react';
import api from '../../api/client';

/**
 * StudioTree — the left column of the Studio.
 * Lazy-loads units when a course expands, lessons when a unit expands.
 *
 * Props:
 *   selected      — { type, id } | null
 *   onSelect      — fn({ type, id, data })
 */
export default function StudioTree({ selected, onSelect }) {
  useAdminText();

  const [courses, setCourses] = useState([]);
  const [unitsByCourse, setUnitsByCourse] = useState({});
  const [lessonsByUnit, setLessonsByUnit] = useState({});

  const [expandedCourses, setExpandedCourses] = useState(new Set());
  const [expandedUnits, setExpandedUnits] = useState(new Set());

  const [loadingCourses, setLoadingCourses] = useState(true);
  const [loadingUnits, setLoadingUnits] = useState(new Set());
  const [loadingLessons, setLoadingLessons] = useState(new Set());

  // ── Load courses ───────────────────────────────────────────────────
  const loadCourses = async () => {
    setLoadingCourses(true);
    try {
      const r = await api.get('/admin/learning/courses');
      setCourses(r.data || []);
    } catch {
      toast.error(adminText('Failed to load courses'));
    } finally {
      setLoadingCourses(false);
    }
  };

  useEffect(() => { loadCourses(); }, []);

  // ── Toggle course: load units on first expand ──────────────────────
  const toggleCourse = async (course) => {
    const next = new Set(expandedCourses);
    if (next.has(course.id)) {
      next.delete(course.id);
      setExpandedCourses(next);
      return;
    }
    next.add(course.id);
    setExpandedCourses(next);

    if (!unitsByCourse[course.id]) {
      setLoadingUnits(prev => new Set(prev).add(course.id));
      try {
        const r = await api.get(`/admin/learning/courses/${course.id}/units`);
        setUnitsByCourse(prev => ({ ...prev, [course.id]: r.data || [] }));
      } catch {
        toast.error(adminText('Failed to load units'));
      } finally {
        setLoadingUnits(prev => {
          const s = new Set(prev);
          s.delete(course.id);
          return s;
        });
      }
    }
  };

  // ── Toggle unit: load lessons on first expand ──────────────────────
  const toggleUnit = async (unit) => {
    const next = new Set(expandedUnits);
    if (next.has(unit.id)) {
      next.delete(unit.id);
      setExpandedUnits(next);
      return;
    }
    next.add(unit.id);
    setExpandedUnits(next);

    if (!lessonsByUnit[unit.id]) {
      setLoadingLessons(prev => new Set(prev).add(unit.id));
      try {
        const r = await api.get(`/admin/learning/units/${unit.id}/lessons`);
        setLessonsByUnit(prev => ({ ...prev, [unit.id]: r.data || [] }));
      } catch {
        toast.error(adminText('Failed to load lessons'));
      } finally {
        setLoadingLessons(prev => {
          const s = new Set(prev);
          s.delete(unit.id);
          return s;
        });
      }
    }
  };

  const isSelected = (type, id) => selected?.type === type && selected?.id === id;

  // ── Render ─────────────────────────────────────────────────────────
  if (loadingCourses) {
    return (
      <div className="flex-1 flex items-center justify-center text-zinc-400 text-xs py-10">
        <Loader2 size={14} className="animate-spin me-2" />{adminText(" Loading… ")}</div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="flex-1 p-6 text-center text-xs text-zinc-400">{adminText(" No courses yet. ")}</div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto py-2">
      {/* Refresh + New Course */}
      <div className="px-3 pb-2 flex items-center justify-between">
        <button
          onClick={() => onSelect?.({ action: 'newCourse' })}
          className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 hover:text-emerald-800"
          title={adminText("Create a new course")}
        >
          <Plus size={11} />{adminText(" New course ")}</button>
        <button
          onClick={loadCourses}
          className="p-1 rounded hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600"
          title={adminText("Refresh courses")}
        >
          <RefreshCw size={12} />
        </button>
      </div>

      <ul className="space-y-0.5 px-1">
        {courses.map(course => {
          const isOpen = expandedCourses.has(course.id);
          const units = unitsByCourse[course.id] || [];
          const isLoadingUnits = loadingUnits.has(course.id);
          const courseSel = isSelected('course', course.id);

          return (
            <li key={course.id}>
              {/* Course row */}
              <div
                className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
                  courseSel ? 'bg-emerald-50 text-emerald-900' : 'hover:bg-zinc-100 text-zinc-700'
                }`}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); toggleCourse(course); }}
                  className="p-0.5 rounded hover:bg-zinc-200 shrink-0"
                >
                  {isOpen
                    ? <ChevronDown size={12} className="text-zinc-500" />
                    : <ChevronRight size={12} className="text-zinc-400" />}
                </button>

                <span
                  onClick={() => onSelect({ type: 'course', id: course.id, data: course })}
                  className="flex items-center gap-2 flex-1 min-w-0"
                >
                  <span className="text-base shrink-0">{course.icon || '📘'}</span>
                  <span className="text-xs font-medium truncate">{course.name}</span>
                </span>

                <button
                  onClick={(e) => { e.stopPropagation(); onSelect({ type: 'course', id: course.id, data: course, action: 'newUnit' }); }}
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-emerald-100 text-emerald-700 shrink-0"
                  title={adminText("Add unit")}
                >
                  <Plus size={11} />
                </button>
              </div>

              {/* Units */}
              {isOpen && (
                <ul className="ms-5 mt-0.5 space-y-0.5 border-s border-zinc-200 ps-2">
                  {isLoadingUnits ? (
                    <li className="text-[11px] text-zinc-400 py-1.5 px-2 flex items-center gap-1.5">
                      <Loader2 size={10} className="animate-spin" />{adminText(" Loading units… ")}</li>
                  ) : units.length === 0 ? (
                    <li className="text-[11px] text-zinc-400 italic py-1.5 px-2">{adminText(" No units yet ")}</li>
                  ) : (
                    units.map(unit => {
                      const uOpen = expandedUnits.has(unit.id);
                      const lessons = lessonsByUnit[unit.id] || [];
                      const isLoadingLessons = loadingLessons.has(unit.id);
                      const unitSel = isSelected('unit', unit.id);

                      return (
                        <li key={unit.id}>
                          {/* Unit row */}
                          <div
                            className={`group flex items-center gap-1.5 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
                              unitSel ? 'bg-violet-50 text-violet-900' : 'hover:bg-zinc-100 text-zinc-700'
                            }`}
                          >
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleUnit(unit); }}
                              className="p-0.5 rounded hover:bg-zinc-200 shrink-0"
                            >
                              {uOpen
                                ? <ChevronDown size={11} className="text-zinc-500" />
                                : <ChevronRight size={11} className="text-zinc-400" />}
                            </button>

                            <span
                              onClick={() => onSelect({ type: 'unit', id: unit.id, data: unit })}
                              className="flex items-center gap-2 flex-1 min-w-0"
                            >
                              <Layers size={12} className="text-violet-500 shrink-0" />
                              <span className="text-xs truncate">{unit.title}</span>
                            </span>

                            <button
                              onClick={(e) => { e.stopPropagation(); onSelect({ type: 'unit', id: unit.id, data: unit, action: 'newLesson' }); }}
                              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-violet-100 text-violet-700 shrink-0"
                              title={adminText("Add lesson")}
                            >
                              <Plus size={11} />
                            </button>
                          </div>

                          {/* Lessons */}
                          {uOpen && (
                            <ul className="ms-5 mt-0.5 space-y-0.5 border-s border-zinc-200 ps-2">
                              {isLoadingLessons ? (
                                <li className="text-[11px] text-zinc-400 py-1.5 px-2 flex items-center gap-1.5">
                                  <Loader2 size={10} className="animate-spin" />{adminText(" Loading lessons… ")}</li>
                              ) : lessons.length === 0 ? (
                                <li className="text-[11px] text-zinc-400 italic py-1.5 px-2">{adminText(" No lessons yet ")}</li>
                              ) : (
                                lessons.map(lesson => {
                                  const lSel = isSelected('lesson', lesson.id);
                                  return (
                                    <li key={lesson.id}>
                                      <div
                                        onClick={() => onSelect({ type: 'lesson', id: lesson.id, data: lesson })}
                                        className={`flex items-center gap-2 px-2 py-1.5 rounded-md cursor-pointer transition-colors ${
                                          lSel ? 'bg-sky-50 text-sky-900' : 'hover:bg-zinc-100 text-zinc-600'
                                        }`}
                                      >
                                        <FileText size={11} className="text-sky-500 shrink-0" />
                                        <span className="text-[11px] truncate">{lesson.title}</span>
                                      </div>
                                    </li>
                                  );
                                })
                              )}
                            </ul>
                          )}
                        </li>
                      );
                    })
                  )}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
