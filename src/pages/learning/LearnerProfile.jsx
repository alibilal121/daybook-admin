import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import AccountAvatar from '../../components/AccountAvatar';
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect, useCallback } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { User, Flame, Trophy, CheckCircle2, Heart, TrendingDown, Sparkles } from 'lucide-react';

export default function LearnerProfile() {
  useAdminText();

  const { t, lang } = useLocale();
  const { userId } = useParams();
  const [data, setData] = useState(null);
  const [accuracy, setAccuracy] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('overview');

  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError(''); setNotFound(false); setData(null); setAccuracy([]);
    const [profile, stats] = await Promise.allSettled([
      api.get(`/admin/insights/users/${userId}/progress`),
      api.get(`/admin/insights/users/${userId}/accuracy`),
    ]);
    if (profile.status === 'fulfilled') setData(profile.value.data);
    else { setNotFound(profile.reason?.response?.status === 404); setError('Could not load learner profile'); }
    if (stats.status === 'fulfilled') setAccuracy(Array.isArray(stats.value.data) ? stats.value.data : []);
    setLoading(false);
  }, [userId]);
  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="admin-card p-6 animate-pulse" role="status">{adminText('Loading…')}</div>;
  if (!data) return <div className="admin-card p-6" role="alert"><p>{notFound ? t('admin.auto.learner_not_found') : adminText(error)}</p><div className="mt-4 flex gap-3"><button className="admin-secondary-button" onClick={load}>{actionLabel(adminText('Retry'))}</button><Link className="admin-secondary-button" to="/learning/learners">{adminText('Back to learners')}</Link></div></div>;

  const { user, progress, courses = [], recent_activity = [], achievements = [], speaking_submissions = [] } = data;

  return (
    <div>
      

      <div className="bg-pine text-white rounded-2xl p-6 mb-6">
        <div className="flex items-center gap-4">
          <AccountAvatar user={user} size={64} />
          <div>
            <PageTitle contextual as="h1" className="text-2xl font-extrabold tracking-tight">{headingLabel(user.username)}</PageTitle>
            <div className="text-white/80 text-sm">{user.email}</div>
            <div className="text-white/60 text-xs mt-1">{adminText(" Joined ")}{new Date(user.created_at).toLocaleDateString(lang)}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <KPI label={adminText(t('admin.auto.total_xp'))} value={progress?.total_xp || 0} icon={Sparkles} color="bg-purple-50" />
        <KPI label={adminText(t('admin.auto.current_streak'))} value={`${progress?.streak || 0} ${adminText('days')}`} icon={Flame} color="bg-orange-50" />
        <KPI label={adminText(t('admin.auto.best_streak'))} value={`${progress?.longest_streak || 0} ${adminText('days')}`} icon={Trophy} color="bg-amber-50" />
        <KPI label={adminText(t('admin.auto.lessons_done'))} value={progress?.completed_lessons?.length || 0} icon={CheckCircle2} color="bg-green-50" />
        <KPI label={adminText(t('admin.auto.hearts'))} value={progress?.hearts ?? 5} icon={Heart} color="bg-red-50" />
      </div>

      <div className="admin-tab-list admin-tab-list-wrap mb-5">
        {[
          { id: 'overview', label: 'Overview' },
          { id: 'courses', label: 'Courses' },
          { id: 'activity', label: 'Activity' },
          { id: 'achievements', label: 'Achievements' },
          { id: 'speaking', label: `Speaking (${speaking_submissions?.length || 0})` },
        ].map(t => (
          <button key={t.id}
            onClick={() => setTab(t.id)}
            aria-selected={tab === t.id} className={`admin-tab ${
              tab === t.id
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate hover:text-ink'
            }`}>
            {actionLabel(adminText(t.label))}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-line p-5">
            <h3 className="font-semibold mb-4 flex items-center gap-2"><TrendingDown size={16} />{adminText(" Weakest Lessons")}</h3>
            {accuracy.length === 0 ? (
              <p className="text-sm text-slate">{t('admin.auto.no_data_yet')}</p>
            ) : (
              <div className="space-y-2">
                {accuracy.slice(0, 5).map(a => (
                  <div key={a.lesson_id} className="flex items-center gap-3">
                    <div className="flex-1">
                      <div className="text-sm font-medium">{a.lesson_title}</div>
                      <div className="text-xs text-slate">{a.course_name} · {a.unit_title}</div>
                    </div>
                    <div className="w-32 bg-zinc-100 h-2 rounded-full overflow-hidden">
                      <div className={`h-full ${
                        a.accuracy >= 80 ? 'bg-green-500' :
                        a.accuracy >= 60 ? 'bg-amber-500' : 'bg-red-500'
                      }`} style={{ width: `${a.accuracy}%` }} />
                    </div>
                    <div className="text-sm font-semibold w-12 text-end">{a.accuracy}%</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-line p-5">
            <h3 className="font-semibold mb-4">{t('admin.auto.latest_activity')}</h3>
            {recent_activity?.length === 0 ? (
              <p className="text-sm text-slate">{t('admin.auto.no_activity_yet')}</p>
            ) : (
              <div className="space-y-2">
                {recent_activity.slice(0, 10).map(a => (
                  <div key={a.id} className="flex items-center gap-3 text-sm py-1 border-b last:border-b-0">
                    <span className={`w-2 h-2 rounded-full ${
                      a.event_type === 'lesson_complete' ? 'bg-green-500' :
                      a.event_type === 'exercise_correct' ? 'bg-blue-500' :
                      a.event_type === 'exercise_wrong' ? 'bg-red-500' : 'bg-gray-400'
                    }`} />
                    <span className="font-medium">{adminText(a.event_type.replace(/_/g, ' '))}</span>
                    {a.lesson_title && <span className="text-slate">· {a.lesson_title}</span>}
                    <span className="ml-auto text-xs text-zinc-400">
                      {new Date(a.created_at).toLocaleString(lang)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="bg-white rounded-2xl border border-line">
          {courses.length === 0 ? (
            <div className="p-8 text-center text-slate text-sm">{t('admin.auto.no_courses_started')}</div>
          ) : (
            <div className="divide-y">
              {courses.map(c => {
                const pct = c.total_lessons > 0 ? Math.round((c.lessons_completed / c.total_lessons) * 100) : 0;
                return (
                  <div key={c.id} className="p-5">
                    <div className="flex items-center gap-4">
                      <div className="text-3xl">{c.icon}</div>
                      <div className="flex-1">
                        <div className="font-semibold">{c.name}</div>
                        <div className="text-xs text-slate">{c.language}</div>
                        <div className="mt-2 flex items-center gap-3">
                          <div className="flex-1 bg-zinc-100 h-2 rounded-full overflow-hidden">
                            <div className="h-full bg-blue-500" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="text-xs font-semibold w-12 text-end">{pct}%</div>
                        </div>
                        <div className="text-xs text-zinc-400 mt-1">
                          {c.lessons_completed}{adminText(" of ")}{c.total_lessons}{adminText(" lessons completed ")}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {tab === 'activity' && (
        <div className="bg-white rounded-2xl border border-line p-5">
          <h3 className="font-semibold mb-4">{t('admin.auto.full_activity_log')}</h3>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {recent_activity.map(a => (
              <div key={a.id} className="flex items-center gap-3 text-sm py-2 border-b last:border-b-0">
                <span className={`w-2 h-2 rounded-full ${
                  a.event_type === 'lesson_complete' ? 'bg-green-500' :
                  a.event_type === 'exercise_correct' ? 'bg-blue-500' :
                  a.event_type === 'exercise_wrong' ? 'bg-red-500' : 'bg-gray-400'
                }`} />
                <span className="font-medium">{adminText(a.event_type.replace(/_/g, ' '))}</span>
                {a.lesson_title && <span className="text-slate text-xs">· {a.lesson_title}</span>}
                {a.exercise_question && (
                  <span className="text-slate text-xs truncate flex-1">
                    "{a.exercise_question.slice(0, 60)}"
                  </span>
                )}
                <span className="ml-auto text-xs text-zinc-400 whitespace-nowrap">
                  {new Date(a.created_at).toLocaleString(lang)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'achievements' && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {achievements.map(a => (
            <div key={a.id} className="bg-white rounded-2xl border border-line p-4 text-center">
              <div className="text-4xl mb-2">{a.icon}</div>
              <div className="font-semibold text-sm">{a.name}</div>
              <div className="text-xs text-slate mt-1">
                {new Date(a.unlocked_at).toLocaleDateString(lang)}
              </div>
            </div>
          ))}
          {achievements.length === 0 && (
            <div className="col-span-full bg-white rounded-2xl border border-line p-8 text-center text-slate">{t('admin.auto.no_achievements_unlocked_yet')}</div>
          )}
        </div>
      )}

      {tab === 'speaking' && (
        <div className="bg-white rounded-2xl border border-line">
          {speaking_submissions?.length === 0 ? (
            <div className="p-8 text-center text-slate text-sm">{t('admin.auto.no_speaking_submissions')}</div>
          ) : (
            <div className="divide-y">
              {speaking_submissions.map(s => (
                <div key={s.id} className="p-4 flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        s.status === 'graded' ? 'bg-green-100 text-green-800' :
                        s.status === 'pending' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>{adminText(s.status)}</span>
                      {s.score && <span className="text-xs font-semibold">{s.score}/5</span>}
                    </div>
                    <audio controls src={s.audio_url} className="w-full h-8 mt-1" />
                    {s.feedback && (
                      <div className="text-xs text-slate mt-2 italic">"{s.feedback}"</div>
                    )}
                  </div>
                  <div className="text-xs text-zinc-400 whitespace-nowrap">
                    {new Date(s.submitted_at).toLocaleDateString(lang)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function KPI({ label, value, icon: Icon, color }) {
  useAdminText();

  return (
    <div className="admin-card p-4">
      <div className={`mb-3 inline-flex rounded-lg p-2 text-pine ${color}`}><Icon size={18} strokeWidth={1.75} /></div>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs text-slate">{adminText(label)}</div>
    </div>
  );
}
