import { HeroCard, SmallCard, QuickLink } from '../../components/ui/DashboardCards';
import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';
import { Target, Calendar, Flame, Snowflake, Trophy, Gem, Sparkles, Award } from 'lucide-react';

export default function GamificationStudio() {
  useAdminText();

  const { t } = useLocale();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get('/admin/gamification/overview')
      .then(res => setStats(res.data))
      .catch(() => { setError(true); toast.error(adminText('Failed to load')); })
      .finally(() => setLoading(false));
  }, []);

  const value = key => loading ? '…' : error ? '—' : (stats?.[key] ?? 0);

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.gamification_studio'))}</PageTitle>
        
      </div>

      <div className="grid grid-cols-1 md:grid-cols-6 auto-rows-fr gap-3 mb-8" aria-busy={loading}>
        <HeroCard to="/gamification/xp" icon={Sparkles} label={t('admin.auto.total_xp_awarded')} value={value('total_xp_awarded')} />
        <SmallCard to="/gamification/quests" icon={Target} label={t('admin.auto.quests_completed')} value={value('quests_completed')} />
        <SmallCard to="/gamification/quests" icon={Calendar} label={t('admin.auto.quests_today')} value={value('quests_today')} />
        <SmallCard to="/gamification/streaks" icon={Flame} label={t('admin.auto.active_streaks')} value={value('active_streaks')} />
        <SmallCard to="/gamification/streaks" icon={Snowflake} label={t('admin.auto.freeze_uses')} value={value('freeze_uses')} />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <QuickLink to="/gamification/xp" icon={Sparkles} label={t('admin.auto.xp_rules')} />
        <QuickLink to="/gamification/quests" icon={Target} label={t('admin.auto.daily_quests')} />
        <QuickLink to="/gamification/leaderboard" icon={Trophy} label={t('admin.auto.leaderboard')} />
        <QuickLink to="/gamification/streaks" icon={Flame} label={t('admin.auto.streaks')} />
        <QuickLink to="/gamification/gems" icon={Gem} label={t('admin.auto.gems')} />
        <QuickLink to="/gamification/achievements" icon={Award} label={adminText('Achievements')} />
      </div>
    </div>
  );
}
