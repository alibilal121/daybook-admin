import { HeroCard, SmallCard, MiniCard, QuickLink } from '../../components/ui/DashboardCards';
import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import {
  Users, CheckCircle2, Target, TrendingUp, BookOpen, ScrollText,
  GraduationCap, Layers, Clapperboard, Image as ImageIcon, Database, FileUp, BarChart3, Tag,
} from 'lucide-react';

export default function LearningManager() {
  useAdminText();

  const { t } = useLocale();
  const [stats, setStats] = useState({
    courses: 0, units: 0, lessons: 0, exercises: 0, media: 0,
    totalUsers: 0, activeLearners: 0, lessonsCompleted: 0,
    exercisesAnswered: 0, correctAnswers: 0, accuracy: 0,
  });
  const [daily, setDaily] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
      .catch(() => { setError(true); toast.error(adminText('Failed to load analytics')); })
      .finally(() => setLoading(false));
  }, []);

  const maxLessons = Math.max(...daily.map(d => d.lessons_completed || 0), 1);
  const maxUsers = Math.max(...daily.map(d => d.users || 0), 1);

  const value = key => loading ? '…' : error ? '—' : (stats[key] ?? 0);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.learningManager.title'))}</PageTitle>
        
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 auto-rows-fr gap-3 mb-8" aria-busy={loading}>
        <HeroCard to="/learning/learners" icon={Users} label={t('admin.auto.active_learners')} value={value('activeLearners')} />
        <SmallCard icon={CheckCircle2} label={t('admin.auto.lessons_completed')} value={value('lessonsCompleted')} />
        <SmallCard icon={Target} label={t('admin.auto.exercises_answered')} value={value('exercisesAnswered')} />
        <SmallCard to="/users" icon={Users} label={t('admin.auto.total_users')} value={value('totalUsers')} />
        <SmallCard to="/learning/analytics" icon={TrendingUp} label={adminText('Accuracy')} value={loading || error ? value('accuracy') : String(stats.accuracy ?? 0) + '%'} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        <MiniCard label={t('admin.auto.courses')} value={value('courses')} icon={GraduationCap} to="/learning/courses" />
        <MiniCard label={t('admin.auto.units')} value={value('units')} icon={Layers} />
        <MiniCard label={t('admin.auto.lessons')} value={value('lessons')} icon={BookOpen} />
        <MiniCard label={t('admin.auto.exercises')} value={value('exercises')} icon={ScrollText} to="/learning/exercises" />
        <MiniCard label={t('admin.auto.media_files')} value={value('media')} icon={ImageIcon} to="/learning/media" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-8">
        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="font-semibold text-zinc-800 text-sm mb-4">{t('admin.auto.lessons_completed_last_30_days')}</h3>
          {daily.length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">{t('admin.learningManager.noData')}</p>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {daily.map((d, i) => {
                const height = ((d.lessons_completed || 0) / maxLessons) * 100;
                return (
                  <div key={i} className="h-full min-w-0 flex-1 flex flex-col items-center justify-end">
                    <div className="w-full bg-emerald-600 rounded-t"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={adminText(`${d.date}: ${d.lessons_completed} lessons`)} />
                    <div className="text-[8px] text-zinc-400 mt-1 truncate w-full text-center">
                      {d.date?.slice(5, 10)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-zinc-200 p-5">
          <h3 className="font-semibold text-zinc-800 text-sm mb-4">{t('admin.auto.active_users_last_30_days')}</h3>
          {daily.length === 0 ? (
            <p className="text-zinc-400 text-sm py-8 text-center">{t('admin.learningManager.noData')}</p>
          ) : (
            <div className="flex items-end gap-1 h-32">
              {daily.map((d, i) => {
                const height = ((d.users || 0) / maxUsers) * 100;
                return (
                  <div key={i} className="h-full min-w-0 flex-1 flex flex-col items-center justify-end">
                    <div className="w-full bg-emerald-600 rounded-t"
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={adminText(`${d.date}: ${d.users} users`)} />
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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <QuickLink to="/learning/courses" icon={GraduationCap} label={t('admin.auto.manage_courses')} />
        <QuickLink to="/learning/media" icon={ImageIcon} label={t('admin.auto.media_library')} />
        <QuickLink to="/learning/studio?import=1" icon={FileUp} label={t('admin.auto.bulk_import')} />
        <QuickLink to="/learning/analytics" icon={BarChart3} label={t('admin.auto.analytics')} />
      </div>
    </div>
  );
}
