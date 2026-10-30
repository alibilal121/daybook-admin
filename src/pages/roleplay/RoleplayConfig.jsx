import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import RoleplayScenarioEditor from './RoleplayScenarioEditor';
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { Link } from 'react-router-dom';
import { VenetianMask, CheckCircle2, Users, Calendar, Save } from 'lucide-react';

export default function RoleplayConfig() {
  useAdminText();

  const { t } = useLocale();
  const [rules, setRules] = useState(null);
  const [tiers, setTiers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newTier, setNewTier] = useState({
    tier_name: '',
    min_messages: 3,
    xp_reward: 30,
    icon: '⭐',
    description: '',
    order_number: 99,
  });
  const [showTierModal, setShowTierModal] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const [rRes, tRes, sRes] = await Promise.all([
        api.get('/admin/roleplay/access-rules'),
        api.get('/admin/roleplay/xp-tiers'),
        api.get('/admin/roleplay/stats'),
      ]);
      setRules(rRes.data);
      setTiers(tRes.data);
      setStats(sRes.data);
    } catch {
      toast.error(adminText('Failed to load'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const saveRules = async () => {
    setSaving(true);
    try {
      await api.put('/admin/roleplay/access-rules', rules);
      toast.success(adminText('Access rules saved'));
    } catch {
      toast.error(adminText('Failed to save'));
    } finally {
      setSaving(false);
    }
  };

  const createTier = async () => {
    if (!newTier.tier_name.trim()) return toast.error(adminText('Name required'));
    try {
      await api.post('/admin/roleplay/xp-tiers', newTier);
      toast.success(adminText('Tier created'));
      setShowTierModal(false);
      setNewTier({
        tier_name: '', min_messages: 3, xp_reward: 30,
        icon: '⭐', description: '', order_number: 99,
      });
      load();
    } catch {
      toast.error(adminText('Failed'));
    }
  };

  const deleteTier = async (id) => {
    if (!confirm(adminText('Delete this tier?'))) return;
    try {
      await api.delete(`/admin/roleplay/xp-tiers/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch {
      toast.error(adminText('Failed'));
    }
  };

  const updateTierField = (id, field, value) => {
    setTiers((prev) => prev.map((t) =>
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  const saveTier = async (tier) => {
    try {
      await api.put(`/admin/roleplay/xp-tiers/${tier.id}`, {
        tier_name: tier.tier_name,
        min_messages: tier.min_messages,
        xp_reward: tier.xp_reward,
        icon: tier.icon,
        description: tier.description,
        order_number: tier.order_number,
        is_active: tier.is_active === 1 || tier.is_active === true,
      });
      toast.success(adminText('Saved'));
    } catch {
      toast.error(adminText('Failed'));
    }
  };

  if (loading || !rules) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink mb-1">{headingLabel(adminText(" AI Roleplay Config "))}</PageTitle>
      
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-white px-4 py-3">
        <p className="text-sm text-slate">{adminText("Student conversations use your configured AI provider. API keys stay on the server.")}</p>
        <Link to="/settings/ai" className="rounded-lg bg-emerald-700 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-800">{adminText("AI provider settings")}</Link>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
          <Stat label={adminText(t('admin.auto.total_sessions'))} value={stats.totalSessions} icon={VenetianMask} />
          <Stat label={adminText(t('admin.auto.completed'))} value={stats.completedSessions} icon={CheckCircle2} />
          <Stat label={adminText(t('admin.auto.unique_users'))} value={stats.uniqueUsers} icon={Users} />
          <Stat label={adminText(t('admin.auto.xp_awarded'))} value={stats.totalXpAwarded} icon="⭐" />
          <Stat label={adminText(t('admin.auto.sessions_today'))} value={stats.sessionsToday} icon={Calendar} />
        </div>
      )}

      {/* Access Rules */}
      <div className="bg-white rounded-2xl border border-line p-6 mb-6">
        <h2 className="text-lg font-semibold mb-4">{headingLabel(t('admin.auto.access_rules'))}</h2>

        <div className="space-y-4">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={rules.enabled === 1 || rules.enabled === true}
              onChange={(e) => setRules({ ...rules, enabled: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">{t('admin.auto.feature_enabled')}</span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={rules.require_subscription === 1 || rules.require_subscription === true}
              onChange={(e) => setRules({ ...rules, require_subscription: e.target.checked })}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">{t('admin.auto.require_active_subscription_or_with_xp_streak')}</span>
          </label>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.min_total_xp_to_unlock')}</label>
              <input
                type="number"
                value={rules.min_total_xp || 0}
                onChange={(e) => setRules({ ...rules, min_total_xp: +e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <p className="text-xs text-zinc-400 mt-1">{adminText("0 = no XP requirement")}</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.min_streak_to_unlock')}</label>
              <input
                type="number"
                value={rules.min_streak || 0}
                onChange={(e) => setRules({ ...rules, min_streak: +e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <p className="text-xs text-zinc-400 mt-1">{adminText("0 = no streak requirement")}</p>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.daily_session_limit')}</label>
              <input
                type="number"
                value={rules.daily_session_limit || 0}
                onChange={(e) => setRules({ ...rules, daily_session_limit: +e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <p className="text-xs text-zinc-400 mt-1">{adminText("0 = unlimited")}</p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.unlock_message_shown_to_locked_users')}</label>
            <input
              type="text"
              value={rules.unlock_message || ''}
              onChange={(e) => setRules({ ...rules, unlock_message: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.subscription_promotion_message')}</label>
            <input
              type="text"
              value={rules.subscribe_message || ''}
              onChange={(e) => setRules({ ...rules, subscribe_message: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={saveRules}
            disabled={saving}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
          >
            {actionLabel(saving ? adminText('Saving…') : <><Save size={14} className="inline -mt-0.5 mr-1" />{adminText(" Save Rules")}</>)}
          </button>
        </div>
      </div>

      <RoleplayScenarioEditor />

      {/* XP Tiers */}
      <div className="bg-white rounded-2xl border border-line p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold">{headingLabel(t('admin.auto.xp_reward_tiers'))}</h2>
          <button
            onClick={() => setShowTierModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-semibold"
          >{actionLabel(adminText(" + New Tier "))}</button>
        </div>

        <p className="text-sm text-slate mb-4">{t('admin.auto.users_earn_xp_based_on_how_many_messages_they_exchange_the_h')}</p>

        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-start text-xs font-semibold text-slate uppercase">
            <tr>
              <th className="px-3 py-2 w-16">{t('admin.auto.icon')}</th>
              <th className="px-3 py-2">{t('admin.auto.tier_name')}</th>
              <th className="px-3 py-2 w-28 text-center">{t('admin.auto.min_msgs')}</th>
              <th className="px-3 py-2 w-28 text-center">{adminText("XP")}</th>
              <th className="px-3 py-2 w-20 text-center">{t('admin.auto.active')}</th>
              <th className="px-3 py-2 w-24"></th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tiers.map((t) => (
              <tr key={t.id} className="hover:bg-zinc-50">
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={t.icon || ''}
                    onChange={(e) => updateTierField(t.id, 'icon', e.target.value)}
                    maxLength={4}
                    className="w-12 px-2 py-1 border rounded text-center text-lg"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="text"
                    value={t.tier_name || ''}
                    onChange={(e) => updateTierField(t.id, 'tier_name', e.target.value)}
                    className="w-full px-2 py-1 border rounded text-sm"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  <input
                    type="number"
                    value={t.min_messages || 0}
                    onChange={(e) => updateTierField(t.id, 'min_messages', +e.target.value)}
                    className="w-20 px-2 py-1 border rounded text-center"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  <input
                    type="number"
                    value={t.xp_reward || 0}
                    onChange={(e) => updateTierField(t.id, 'xp_reward', +e.target.value)}
                    className="w-20 px-2 py-1 border rounded text-center font-semibold text-amber-600"
                  />
                </td>
                <td className="px-3 py-2 text-center">
                  <input
                    type="checkbox"
                    checked={t.is_active === 1 || t.is_active === true}
                    onChange={(e) => updateTierField(t.id, 'is_active', e.target.checked)}
                  />
                </td>
                <td className="px-3 py-2 text-end">
                  <button
                    onClick={() => saveTier(t)}
                    className="text-xs bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700 mr-1"
                  >{actionLabel(adminText(" Save "))}</button>
                  <button
                    onClick={() => deleteTier(t.id)}
                    className="text-xs bg-rose-50 text-rose-600 px-2 py-1 rounded hover:bg-rose-100"
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* New tier modal */}
      {showTierModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl border border-line-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">{t('admin.auto.new_tier')}</h3>
            <div className="space-y-3">
              <input
                placeholder={adminText(t('admin.auto.tier_name_e_g_marathon_chat'))}
                value={newTier.tier_name}
                onChange={(e) => setNewTier({ ...newTier, tier_name: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  placeholder={adminText(t('admin.auto.min_messages'))}
                  value={newTier.min_messages}
                  onChange={(e) => setNewTier({ ...newTier, min_messages: +e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
                <input
                  type="number"
                  placeholder={adminText(t('admin.auto.xp_reward'))}
                  value={newTier.xp_reward}
                  onChange={(e) => setNewTier({ ...newTier, xp_reward: +e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg text-sm"
                />
              </div>
              <input
                placeholder={adminText(t('admin.auto.icon_emoji'))}
                value={newTier.icon}
                onChange={(e) => setNewTier({ ...newTier, icon: e.target.value })}
                maxLength={4}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
            <div className="flex gap-2 justify-end mt-4">
              <button
                onClick={() => setShowTierModal(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-slate-200 text-sm"
              >{actionLabel(adminText(" Cancel "))}</button>
              <button
                onClick={createTier}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 text-sm"
              >{actionLabel(adminText(" Create "))}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, icon: Icon}) {
  useAdminText();

  return (
    <div className="bg-white rounded-2xl border border-line p-4">
      <div className="text-2xl mb-1"><Icon size={18} strokeWidth={2} /></div>
      <div className="text-xl font-bold text-ink">{value}</div>
      <div className="text-xs text-slate">{adminText(label)}</div>
    </div>
  );
}
