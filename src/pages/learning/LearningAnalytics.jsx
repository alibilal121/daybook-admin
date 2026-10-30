import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function LearningAnalytics() {
  useAdminText();

  const { t } = useLocale();
  const [overview, setOverview] = useState(null);
  const [courses, setCourses] = useState([]);
  const [hardest, setHardest] = useState([]);
  const [daily, setDaily] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/learning/analytics/overview'),
      api.get('/admin/learning/analytics/courses'),
      api.get('/admin/learning/analytics/hardest-questions'),
      api.get('/admin/learning/analytics/daily'),
      api.get('/admin/learning/analytics/activity'),
    ])
      .then(([o, c, h, d, a]) => {
        setOverview(o.data);
        setCourses(c.data);
        setHardest(h.data);
        setDaily(d.data || []);
        setActivity(a.data || []);
      })
      .catch(() => toast.error(adminText('Failed to load analytics')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div>{adminText("Loading analytics…")}</div>;

  return (
    <div>
      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-6">{headingLabel(t('admin.auto.learning_analytics'))}</PageTitle>

      {/* Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <Card label={adminText(t('admin.auto.active_learners'))} value={overview?.activeLearners} sub={adminText("Last 7 days")} />
        <Card label={adminText(t('admin.auto.lessons_completed'))} value={overview?.lessonsCompleted} />
        <Card label={adminText(t('admin.auto.exercises_answered'))} value={overview?.exercisesAnswered} />
        <Card label={adminText(t('admin.auto.accuracy'))} value={`${overview?.accuracy}%`} highlight />
      </div>

      {/* Course Performance */}
      <div className="bg-white rounded-2xl border border-line mb-6">
        <div className="p-5 border-b">
          <h3 className="font-semibold">{t('admin.auto.course_performance')}</h3>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-start text-xs text-slate uppercase">
            <tr>
              <th className="px-5 py-3">{t('admin.auto.course')}</th>
              <th className="px-5 py-3 text-end">{t('admin.auto.units')}</th>
              <th className="px-5 py-3 text-end">{t('admin.auto.lessons')}</th>
              <th className="px-5 py-3 text-end">{t('admin.auto.enrolled')}</th>
              <th className="px-5 py-3 text-end">{t('admin.auto.completions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {courses.map(c => (
              <tr key={c.id} className="hover:bg-zinc-50">
                <td className="px-5 py-3">
                  <span className="mr-2">{c.icon}</span>
                  <span className="font-medium">{c.name}</span>
                </td>
                <td className="px-5 py-3 text-end">{c.units}</td>
                <td className="px-5 py-3 text-end">{c.lessons}</td>
                <td className="px-5 py-3 text-end">{c.enrolled_users}</td>
                <td className="px-5 py-3 text-end font-semibold text-green-700">{c.completions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Hardest Questions */}
      <div className="bg-white rounded-2xl border border-line mb-6">
        <div className="p-5 border-b">
          <h3 className="font-semibold">{adminText("🎯 Hardest Questions")}</h3>
          <p className="text-xs text-slate mt-1">{t('admin.auto.questions_with_the_highest_wrong_answer_rate')}</p>
        </div>
        {hardest.length === 0 ? (
          <div className="p-8 text-center text-slate text-sm">{t('admin.auto.no_data_yet')}</div>
        ) : (
          <div className="divide-y">
            {hardest.slice(0, 10).map(q => (
              <div key={q.id} className="p-4 flex items-start gap-4">
                <div className="text-2xl font-extrabold tracking-tight text-red-500">{q.wrong_rate}%</div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{q.question}</div>
                  <div className="text-xs text-slate mt-1">{t('admin.auto.correct')}<span className="text-green-700 font-medium">{q.correct_answer}</span>
                    {' · '}{q.correct_count} ✅ / {q.wrong_count} ❌ ({q.total_attempts}{adminText(" total) ")}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-2xl border border-line">
        <div className="p-5 border-b">
          <h3 className="font-semibold">{t('admin.auto.recent_activity')}</h3>
        </div>
        {activity.length === 0 ? (
          <div className="p-8 text-center text-slate text-sm">{t('admin.auto.no_activity_yet')}</div>
        ) : (
          <div className="divide-y max-h-96 overflow-y-auto">
            {activity.slice(0, 30).map(a => (
              <div key={a.id} className="px-5 py-3 flex items-center gap-3 text-sm">
                <span className={`w-2 h-2 rounded-full ${
                  a.event_type === 'lesson_complete' ? 'bg-green-500' :
                  a.event_type === 'exercise_correct' ? 'bg-blue-500' :
                  a.event_type === 'exercise_wrong' ? 'bg-red-500' :
                  'bg-gray-400'
                }`} />
                <span className="font-medium">{a.username}</span>
                <span className="text-slate">{a.event_type.replace(/_/g, ' ')}</span>
                {a.lesson_title && <span className="text-ink">· {a.lesson_title}</span>}
                <span className="ml-auto text-xs text-zinc-400">
                  {new Date(a.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function Card({ label, value, sub, highlight }) {
  useAdminText();

  return (
    <div className={`rounded-lg shadow p-4 ${highlight ? 'bg-green-50' : 'bg-white'}`}>
      <div className="text-2xl font-extrabold tracking-tight text-ink">{value ?? '—'}</div>
      <div className="text-sm text-slate mt-1">{adminText(label)}</div>
      {sub && <div className="text-xs text-zinc-400 mt-1">{adminText(sub)}</div>}
    </div>
  );
}
