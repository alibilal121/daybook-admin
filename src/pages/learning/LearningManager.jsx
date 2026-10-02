import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import {
  Users, CheckCircle2, Target, TrendingUp, BookOpen, ScrollText,
  Image as ImageIcon, Database, FileUp, BarChart3, Tag,
} from 'lucide-react';

export default function LearningManager() {
  const { t } = useLocale();
  const [stats, setStats] = useState({
    courses: 0, units: 0, lessons: 0, exercises: 0, media: 0,
    totalUsers: 0, activeLearners: 0, lessonsCompleted: 0,
    exercisesAnswered: 0, correctAnswers: 0, accuracy: 0,
  });
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/learning/stats'),
      api.get('/admin/learning/analytics/overview'),
      api.get('/admin/learning/analytics/daily'),
    ])
      .then(([sRes, oRes, dRes]) => {
        setStats({ ...sRes.data, ...oRes.data });
        setDaily(dRes.data || []);
      })
      .catch(() => toast.error('Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  const maxLessons = Math.max(...daily.map(d => d.lessons_completed || 0), 1);
  const maxUsers = Math.max(...daily.map(d => d.users || 0), 1);

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2">{t('admin.learningManager.title')}</PageTitle>
        <p className="text-sm text-slate mt-1">{t('admin.auto.complete_control_over_your_learning_platform_content_analyti')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <KPI label={t('admin.auto.active_learners')} value={stats.activeLearners} sub="Last 7 days" icon={Users} to="/learning/learners" />
        <KPI label={t('admin.auto.lessons_completed')} value={stats.lessonsCompleted} sub="All time" icon={CheckCircle2} />
        <KPI label={t('admin.auto.exercises_answered')} value={stats.exercisesAnswered} sub={`${stats.accuracy}% correct`} icon={Target} />
        <KPI label={t('admin.auto.total_users')} value={stats.totalUsers} sub="Registered" icon={TrendingUp} to="/users" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        <KPI label={t('admin.auto.courses')} value={stats.courses} icon={BookOpen} to="/learning/courses" />
        <KPI label={t('admin.auto.units')} value={stats.units} icon={BookOpen} />
        <KPI label={t('admin.auto.lessons')} value={stats.lessons} icon={ScrollText} />
        <KPI label={t('admin.auto.exercises')} value={stats.exercises} icon={Target} />
        <KPI label={t('admin.auto.media_files')} value={stats.media} icon={ImageIcon} to="/learning/media" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h3 className="font-semibold text-zinc-800 text-sm mb-4">{t('admin.auto.lessons_completed_last_30_days')}</h3>
          {daily.length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">{t('admin.learningManager.noData')}</p>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {daily.map((d, i) => {
                const height = ((d.lessons_completed || 0) / maxLessons) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-blue-500 rounded-t"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={`${d.date}: ${d.lessons_completed} lessons`} />
                    <div className="text-[8px] text-zinc-400 mt-1 truncate w-full text-center">
                      {d.date?.slice(5, 10)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-zinc-200 p-6">
          <h3 className="font-semibold text-zinc-800 text-sm mb-4">{t('admin.auto.active_users_last_30_days')}</h3>
          {daily.length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">{t('admin.learningManager.noData')}</p>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {daily.map((d, i) => {
                const height = ((d.users || 0) / maxUsers) * 100;
                return (
                  <div key={i} className="flex-1 flex flex-col items-center">
                    <div className="w-full bg-emerald-500 rounded-t"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={`${d.date}: ${d.users} users`} />
                    <div className="text-[8px] text-zinc-400 mt-1 truncate w-full text-center">
                      {d.date?.slice(5, 10)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <h3 className="text-[11px] font-semibold text-zinc-500 uppercase tracking-widest mb-3">
        {t('admin.learningManager.quickActions')}
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        <Action to="/learning/courses" icon={BookOpen} title={t('admin.auto.manage_courses')} desc="Add, edit, and organize language courses." />
        <Action to="/learning/media" icon={ImageIcon} title={t('admin.auto.media_library')} desc="Upload images, audio, and videos." />
        <Action to="/learning/import-course" icon={FileUp} title={t('admin.auto.bulk_import')} desc="Import courses from JSON or CSV." />
        <Action to="/learning/analytics" icon={BarChart3} title={t('admin.auto.analytics')} desc="See completion rates and hard questions." />
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, sub, to }) {
  const inner = (
    <div className={`group flex items-start justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition-colors ${to ? 'cursor-pointer hover:border-zinc-300 hover:bg-zinc-50/50' : ''}`}>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500 mb-1.5">{label}</div>
        <div className="text-[22px] font-bold tracking-tight text-zinc-900 tabular-nums leading-none">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {sub && <div className="text-[11px] text-zinc-400 mt-1.5">{sub}</div>}
      </div>
      {Icon && <Icon size={16} strokeWidth={1.75} className="mt-0.5 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-500" />}
    </div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

function Action({ to, icon: Icon, title, desc }) {
  return (
    <Link to={to}
      className="group flex items-start gap-3 rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300 hover:bg-zinc-50/50">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-50 text-zinc-500 group-hover:bg-zinc-100 group-hover:text-zinc-700">
        {Icon && <Icon size={16} strokeWidth={1.75} />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-zinc-800 group-hover:text-zinc-900">{title}</div>
        <div className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">{desc}</div>
      </div>
    </Link>
  );
}
