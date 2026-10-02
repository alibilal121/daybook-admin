import { PageTitle } from '../../components/ui';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Target, Calendar, Flame, Snowflake, Trophy, Gem } from 'lucide-react';

export default function GamificationStudio() {
  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/gamification/overview')
      .then(res => setStats(res.data))
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h2">{t('admin.auto.gamification_studio')}</PageTitle>
        <p className="text-sm text-slate">{t('admin.auto.configure_xp_quests_leaderboards_and_streaks')}</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <KPI label={t('admin.auto.total_xp_awarded')} value={(stats?.total_xp_awarded || 0).toLocaleString()} icon="⭐" color="bg-purple-50 text-purple-700" />
        <KPI label={t('admin.auto.quests_completed')} value={stats?.quests_completed || 0} icon={Target} color="bg-blue-50 text-blue-700" />
        <KPI label={t('admin.auto.quests_today')} value={stats?.quests_today || 0} icon={Calendar} color="bg-green-50 text-green-700" />
        <KPI label={t('admin.auto.active_streaks')} value={stats?.active_streaks || 0} icon={Flame} color="bg-orange-50 text-orange-700" />
        <KPI label={t('admin.auto.freeze_uses')} value={stats?.freeze_uses || 0} icon={Snowflake} color="bg-cyan-50 text-cyan-700" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card to="/gamification/xp" icon="⭐" title={t('admin.auto.xp_rules')} desc="Control points for each action." color="bg-purple-50" />
        <Card to="/gamification/quests" icon={Target} title={t('admin.auto.daily_quests')} desc="Design daily challenges." color="bg-blue-50" />
        <Card to="/gamification/leaderboard" icon={Trophy} title={t('admin.auto.leaderboard')} desc="Scoring period and metric." color="bg-amber-50" />
        <Card to="/gamification/streaks" icon={Flame} title={t('admin.auto.streaks')} desc="Thresholds and freeze rules." color="bg-orange-50" />
        <Card to="/gamification/gems" icon={Gem} title={t('admin.auto.gems')} desc="Adjust user gems." color="bg-cyan-50" />
      </div>
    </div>
  );
}

function KPI({ label, value, icon: Icon, color }) {
  return (
    <div className={`${color} rounded-lg p-4`}>
      <div className="text-2xl mb-1"><Icon size={18} strokeWidth={2} /></div>
      <div className="text-xl font-bold">{value}</div>
      <div className="text-xs opacity-80">{label}</div>
    </div>
  );
}

function Card({ to, icon: Icon, title, desc, color }) {
  return (
    <Link to={to} className={`${color} rounded-lg p-5 hover:opacity-90 transition`}>
      <div className="text-3xl mb-2"><Icon size={18} strokeWidth={2} /></div>
      <div className="font-semibold">{title}</div>
      <div className="text-sm opacity-80 mt-1">{desc}</div>
    </Link>
  );
}
