import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function CoursePreview() {
  useAdminText();

  const { t } = useLocale();
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/admin/learning/courses/${courseId}`),
      api.get(`/admin/learning/courses/${courseId}/units`),
    ])
      .then(([cRes, uRes]) => {
        setCourse(cRes.data);
        setUnits(uRes.data);
      })
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, [courseId]);

  const handleDuplicate = async () => {
    const newId = prompt(adminText('New course ID (e.g. french-basics-v2):'));
    if (!newId) return;
    const newName = prompt(adminText('New course name:'));
    if (!newName) return;

    try {
      const res = await api.post(`/admin/learning/courses/${courseId}/duplicate`, {
        new_id: newId,
        new_name: newName,
      });
      toast.success(adminText('Course duplicated!'));
      navigate(`/learning/courses/${newId}`);
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to duplicate'));
    }
  };

  if (loading) return <div>{adminText("Loading…")}</div>;
  if (!course) return <div>{t('admin.auto.course_not_found')}</div>;

  return (
    <div>
      {/* Preview banner */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-800 text-sm">
          <span>👁️</span>
          <span>{t('admin.auto.you_are_viewing_the_course_as_a_student_would_see_it')}</span>
        </div>
        <div className="flex gap-2">
          <button onClick={handleDuplicate}
            className="text-xs px-3 py-1.5 rounded-lg bg-white border border-amber-300 hover:bg-amber-100">{actionLabel(adminText(" 📋 Duplicate "))}</button>
          <Link to={`/learning/courses/${courseId}`}
            className="text-xs px-3 py-1.5 rounded-lg bg-amber-600 text-white hover:bg-amber-700">{adminText(" ← Back to editor ")}</Link>
        </div>
      </div>

      {/* Hero */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-8 text-white mb-6">
        <div className="text-6xl mb-4">{course.icon}</div>
        <PageTitle contextual as="h1" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(course.name)}</PageTitle>
        <p className="text-white/90 mb-4">{course.description}</p>
        <div className="flex gap-3 text-sm">
          <span className="bg-white/20 px-3 py-1 rounded-full">{course.language}</span>
          <span className="bg-white/20 px-3 py-1 rounded-full">{course.level}</span>
          <span className="bg-white/20 px-3 py-1 rounded-full">{units.length}{adminText(" units")}</span>
        </div>
      </div>

      {/* Units */}
      <div className="space-y-4">
        {units.map((u, i) => (
          <div key={u.id} className="bg-white rounded-2xl border border-line p-5">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 text-white flex items-center justify-center font-bold text-lg">
                {u.order_number}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-lg">{u.title}</h3>
                <p className="text-sm text-slate">{u.description}</p>
                <div className="text-xs text-zinc-400 mt-1">
                  {u.lesson_count}{adminText(" lessons · ")}{u.vocab_count}{adminText(" words ")}</div>
              </div>
              <button className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 text-sm">{actionLabel(adminText(" Start Unit → "))}</button>
            </div>
          </div>
        ))}
        {units.length === 0 && (
          <div className="bg-white rounded-2xl border border-line p-12 text-center text-slate">{t('admin.auto.this_course_has_no_units_yet')}</div>
        )}
      </div>
    </div>
  );
}
