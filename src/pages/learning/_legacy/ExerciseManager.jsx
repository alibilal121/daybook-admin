import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { Sparkles, BookOpen, Target } from 'lucide-react';
import api from '../../api/client';

export default function ExerciseManager() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/learning/courses')
      .then(r => setCourses(r.data || []))
      .catch(() => toast.error('Failed to load courses'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 flex items-center gap-2">
          <Target size={20} className="text-emerald-600" /> Exercise Studio
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Click a course to open its exercises. Use the small "Manage" link for course settings.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16 text-zinc-400 text-sm">
          Loading…
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <BookOpen size={32} className="mx-auto text-zinc-300 mb-3" />
          <div className="font-semibold text-zinc-700">No courses yet</div>
          <Link to="/learning/courses" className="text-emerald-700 text-xs underline mt-2 inline-block">
            Create your first course →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {courses.map(c => (
            <div key={c.id} className="relative group">
              {/* Whole card → Studio */}
              <Link
                to={`/learning/exercises/course/${c.id}`}
                className="block bg-white rounded-xl border border-zinc-200 p-5 hover:border-emerald-300 hover:bg-emerald-50/20 transition"
              >
                <div className="text-4xl mb-2">{c.icon || '📘'}</div>
                <div className="font-bold text-zinc-800 truncate pe-16">{c.name}</div>
                <div className="text-xs text-zinc-500 mt-1">
                  {c.language} · {c.level}
                </div>
                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Sparkles size={13} /> Open Studio
                </div>
              </Link>

              {/* Secondary — Manage course (small, top-right corner) */}
              <Link
                to={`/learning/courses/${c.id}`}
                className="absolute top-3 end-3 text-[11px] text-zinc-400 hover:text-zinc-700"
                title="Course settings"
              >
                Manage →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
