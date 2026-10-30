import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function GamificationSettings() {
  useAdminText();

  const { t } = useLocale();
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/gamification-config/settings')
      .then((res) => setS(res.data))
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  const set = (k, v) => setS({ ...s, [k]: v });

  const save = async () => {
    setSaving(true);
    try {
      await api.put('/admin/gamification-config/settings', s);
      toast.success(adminText('Settings saved'));
    } catch {
      toast.error(adminText('Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !s) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink mb-6">{headingLabel(adminText(" ⚙️ Gamification Settings "))}</PageTitle>

      <div className="space-y-5">
        {/* League */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{headingLabel(adminText("🏆 Leagues"))}</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.leagueEnabled}
                onChange={(e) => set('leagueEnabled', e.target.checked)}
                className="w-4 h-4"
              />{t('admin.auto.enabled')}</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{adminText(" Cohort size ")}</label>
              <input
                type="number"
                value={s.leagueCohortSize}
                onChange={(e) => set('leagueCohortSize', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <p className="text-xs text-zinc-400 mt-1">{t('admin.auto.users_per_weekly_leaderboard')}</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.promote_top')}</label>
              <input
                type="number"
                value={s.leaguePromotionCount}
                onChange={(e) => set('leaguePromotionCount', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.demote_bottom')}</label>
              <input
                type="number"
                value={s.leagueDemotionCount}
                onChange={(e) => set('leagueDemotionCount', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Match Madness */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{headingLabel(adminText("⚡ Match Madness"))}</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.matchEnabled}
                onChange={(e) => set('matchEnabled', e.target.checked)}
                className="w-4 h-4"
              />{t('admin.auto.enabled')}</label>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.pairs')}</label>
              <input
                type="number"
                value={s.matchPairsCount}
                onChange={(e) => set('matchPairsCount', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.base_points')}</label>
              <input
                type="number"
                value={s.matchBasePoints}
                onChange={(e) => set('matchBasePoints', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.combo_bonus')}</label>
              <input
                type="number"
                value={s.matchComboBonus}
                onChange={(e) => set('matchComboBonus', +e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>
        </div>

        {/* Daily goal */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{headingLabel(adminText("🎯 Daily Goal"))}</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.dailyGoalEnabled}
                onChange={(e) => set('dailyGoalEnabled', e.target.checked)}
                className="w-4 h-4"
              />{t('admin.auto.enabled')}</label>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.goal_options_minutes')}</label>
            <input
              type="text"
              value={(s.dailyGoalOptions || []).join(', ')}
              onChange={(e) =>
                set(
                  'dailyGoalOptions',
                  e.target.value
                    .split(',')
                    .map((x) => parseInt(x.trim()))
                    .filter((x) => !isNaN(x))
                )
              }
              placeholder="5, 10, 15, 20, 30"
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Legendary */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">{headingLabel(adminText("🏆 Legendary"))}</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.legendaryEnabled}
                onChange={(e) => set('legendaryEnabled', e.target.checked)}
                className="w-4 h-4"
              />{t('admin.auto.enabled')}</label>
          </div>
          <div className="max-w-xs">
            <label className="block text-sm font-medium mb-1">{t('admin.auto.xp_multiplier')}</label>
            <input
              type="number"
              step="0.1"
              value={s.legendaryXpMultiplier}
              onChange={(e) =>
                set('legendaryXpMultiplier', +e.target.value)
              }
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        {/* Radio */}
        <div className="bg-white rounded-2xl border border-line p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">{headingLabel(adminText("📻 DuoRadio"))}</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={s.radioEnabled}
                onChange={(e) => set('radioEnabled', e.target.checked)}
                className="w-4 h-4"
              />{t('admin.auto.enabled')}</label>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={save}
          disabled={saving}
          className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-lg font-semibold disabled:opacity-50"
        >
          {actionLabel(saving ? adminText('Saving…') : adminText('💾 Save Settings'))}
        </button>
      </div>
    </div>
  );
}
