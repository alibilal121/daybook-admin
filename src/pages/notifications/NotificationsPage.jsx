import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../../api/client';
import { useLocale } from '../../contexts/LocaleContext';
import { Bell, Smartphone, Users, Send, Megaphone } from 'lucide-react';

export default function NotificationsPage() {
  useAdminText();

  const { t } = useLocale();
  const [tab, setTab] = useState('send');
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [log, setLog] = useState([]);
  const [loading, setLoading] = useState(true);

  // Test push form
  const [testForm, setTestForm] = useState({
    title: '🔥 Erydu test',
    body: 'Push notifications are working!',
    clickUrl: '/#/learn',
    segment: 'all',
  });
  const [sending, setSending] = useState(false);

  // Broadcast form (goes to in-app bell + push)
  const [broadcastForm, setBroadcastForm] = useState({
    title: '',
    body: '',
    icon: '📢',
    actionUrl: '/learn',
    audience: 'all',
    customUserIds: '',
  });
  const [broadcasting, setBroadcasting] = useState(false);

  // New campaign form
  const [campaignForm, setCampaignForm] = useState({
    title: '',
    body: '',
    icon: '',
    imageUrl: '',
    clickUrl: '/#/learn',
    segment: 'all',
  });

  const load = async () => {
    setLoading(true);
    try {
      const [sRes, setRes, cRes, lRes] = await Promise.all([
        api.get('/admin/notifications/stats'),
        api.get('/admin/notifications/settings'),
        api.get('/admin/notifications/campaigns'),
        api.get('/admin/notifications/log'),
      ]);
      setStats(sRes.data);
      setSettings(setRes.data);
      setCampaigns(cRes.data);
      setLog(lRes.data);
    } catch {
      toast.error(adminText('Failed to load notifications data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSendTest = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api.post('/admin/notifications/test', testForm);
      toast.success(adminText(`Sent: ${res.data.sent || 0} · Failed: ${res.data.failed || 0}`));
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed to send'));
    } finally {
      setSending(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!broadcastForm.title || !broadcastForm.body) {
      return toast.error(adminText('Title and body required'));
    }
    setBroadcasting(true);
    try {
      const payload = {
        title: broadcastForm.title,
        body: broadcastForm.body,
        icon: broadcastForm.icon,
        actionUrl: broadcastForm.actionUrl,
        audience: broadcastForm.audience,
      };
      if (broadcastForm.audience === 'custom') {
        payload.customUserIds = broadcastForm.customUserIds
          .split(',')
          .map((s) => Number(s.trim()))
          .filter((n) => Number.isFinite(n) && n > 0);
        if (payload.customUserIds.length === 0) {
          setBroadcasting(false);
          return toast.error(adminText('Enter at least one user ID'));
        }
      }
      const res = await api.post('/admin/notifications/broadcast', payload);
      toast.success(adminText(`Sent to ${res.data.sent} of ${res.data.targetCount} users`));
      setBroadcastForm({ ...broadcastForm, title: '', body: '' });
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Broadcast failed'));
    } finally {
      setBroadcasting(false);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!campaignForm.title || !campaignForm.body) {
      return toast.error(adminText('Title and body required'));
    }
    try {
      await api.post('/admin/notifications/campaigns', campaignForm);
      toast.success(adminText('Campaign created'));
      setCampaignForm({
        title: '', body: '', icon: '', imageUrl: '',
        clickUrl: '/#/learn', segment: 'all',
      });
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed'));
    }
  };

  const handleSendCampaign = async (id) => {
    if (!confirm(adminText('Send this campaign now?'))) return;
    try {
      const res = await api.post(`/admin/notifications/campaigns/${id}/send`);
      toast.success(adminText(`Sent: ${res.data.sent} · Failed: ${res.data.failed}`));
      load();
    } catch (err) {
      toast.error(adminText(err.response?.data?.error || 'Failed'));
    }
  };

  const handleDeleteCampaign = async (id) => {
    if (!confirm(adminText('Delete this campaign?'))) return;
    try {
      await api.delete(`/admin/notifications/campaigns/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch {
      toast.error(adminText('Failed'));
    }
  };

  const handleSaveSettings = async () => {
    try {
      await api.put('/admin/notifications/settings', settings);
      toast.success(adminText('Settings saved'));
    } catch {
      toast.error(adminText('Failed to save'));
    }
  };

  if (loading || !settings) {
    return <div className="text-center py-12 text-zinc-400">{adminText("Loading…")}</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-ink">{headingLabel(adminText("Push Notifications"))}</PageTitle>
        
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Stat label={adminText(t('admin.auto.active_tokens'))} value={stats.activeTokens} icon={Smartphone} />
          <Stat label={adminText(t('admin.auto.unique_users'))} value={stats.uniqueUsers} icon={Users} />
          <Stat label={adminText(t('admin.auto.campaigns_sent'))} value={stats.campaignsSent} icon={Send} />
          <Stat label={adminText(t('admin.auto.total_pushes'))} value={stats.totalPushes} icon={Bell} />
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        {[
          { id: 'broadcast', label: 'Broadcast', icon: Megaphone },
          { id: 'send', label: '🚀 Send Test' },
          { id: 'campaigns', label: '📨 Campaigns' },
          { id: 'settings', label: '⚙️ Settings' },
          { id: 'log', label: '📋 Log' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 text-sm font-semibold border-b-2 -mb-px transition ${
              tab === t.id
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate hover:text-ink'
            }`}
          >
            {actionLabel(adminText(t.label))}
          </button>
        ))}
      </div>

      {/* Broadcast (in-app bell + push) */}
      {tab === 'broadcast' && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-lg font-semibold mb-1">{headingLabel(adminText("📣 Broadcast"))}</h2>
          <p className="text-sm text-slate mb-4">{t('admin.auto.sends_to_both_the_in_app_bell_and_device_push_respects_user_')}</p>

          <form onSubmit={handleBroadcast} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.notif.title')}</label>
                <input
                  type="text"
                  value={broadcastForm.title}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  placeholder={adminText("🔥 New lessons added!")}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.auto.icon_emoji')}</label>
                <input
                  type="text"
                  value={broadcastForm.icon}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, icon: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  maxLength={4}
                  placeholder="📢"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.body')}</label>
              <textarea
                value={broadcastForm.body}
                onChange={(e) => setBroadcastForm({ ...broadcastForm, body: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                rows={3}
                placeholder={adminText(t('admin.auto.we_just_launched_3_new_units_in_chinese_basics'))}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.auto.tap_action_url')}</label>
                <input
                  type="text"
                  value={broadcastForm.actionUrl}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, actionUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
                  placeholder={adminText("/learn")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.notif.audience')}</label>
                <select
                  value={broadcastForm.audience}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, audience: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="all">{adminText(t('admin.notif.allUsers'))}</option>
                  <option value="active_streak">{adminText("Active streak (3+ days)")}</option>
                  <option value="inactive">{adminText("Inactive (3+ days away)")}</option>
                  <option value="high_xp">{adminText("High XP (500+)")}</option>
                  <option value="custom">{adminText(t('admin.notif.customUserIds'))}</option>
                </select>
              </div>
            </div>

            {broadcastForm.audience === 'custom' && (
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.auto.user_ids_comma_separated')}</label>
                <input
                  type="text"
                  value={broadcastForm.customUserIds}
                  onChange={(e) => setBroadcastForm({ ...broadcastForm, customUserIds: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
                  placeholder="1, 11, 25"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={broadcasting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
            >
              {actionLabel(broadcasting ? adminText('Sending…') : adminText('📣 Send Broadcast'))}
            </button>
          </form>
        </div>
      )}

      {/* Send Test */}
      {tab === 'send' && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-lg font-semibold mb-4">{headingLabel(t('admin.notif.sendTest'))}</h2>
          <form onSubmit={handleSendTest} className="space-y-4 max-w-2xl">
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.notif.title')}</label>
              <input
                type="text"
                value={testForm.title}
                onChange={(e) => setTestForm({ ...testForm, title: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.body')}</label>
              <textarea
                value={testForm.body}
                onChange={(e) => setTestForm({ ...testForm, body: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg"
                rows={2}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.notif.clickUrl')}</label>
                <input
                  type="text"
                  value={testForm.clickUrl}
                  onChange={(e) => setTestForm({ ...testForm, clickUrl: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.notif.segment')}</label>
                <select
                  value={testForm.segment}
                  onChange={(e) => setTestForm({ ...testForm, segment: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                >
                  <option value="all">{adminText(t('admin.notif.allUsers'))}</option>
                  <option value="active_streak">{adminText("Active streak (3+ days)")}</option>
                  <option value="inactive">{adminText("Inactive (3+ days away)")}</option>
                  <option value="high_xp">{adminText("High XP (500+)")}</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={sending}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold disabled:opacity-50"
            >
              {actionLabel(sending ? adminText('Sending…') : adminText('🚀 Send Test Push'))}
            </button>
          </form>
        </div>
      )}

      {/* Campaigns */}
      {tab === 'campaigns' && (
        <div className="space-y-6">
          {/* New campaign */}
          <div className="bg-white rounded-2xl border border-line p-6">
            <h2 className="text-lg font-semibold mb-4">{headingLabel(t('admin.notif.createCampaign'))}</h2>
            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('admin.notif.title')}</label>
                  <input
                    type="text"
                    value={campaignForm.title}
                    onChange={(e) => setCampaignForm({ ...campaignForm, title: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    placeholder={adminText("🔥 New lesson added!")}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('admin.auto.icon_emoji')}</label>
                  <input
                    type="text"
                    value={campaignForm.icon}
                    onChange={(e) => setCampaignForm({ ...campaignForm, icon: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                    maxLength={4}
                    placeholder="🎓"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t('admin.auto.body')}</label>
                <textarea
                  value={campaignForm.body}
                  onChange={(e) => setCampaignForm({ ...campaignForm, body: e.target.value })}
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={2}
                  placeholder={adminText(t('admin.auto.check_out_the_new_course_on_mandarin_numbers'))}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">{t('admin.notif.clickUrl')}</label>
                  <input
                    type="text"
                    value={campaignForm.clickUrl}
                    onChange={(e) => setCampaignForm({ ...campaignForm, clickUrl: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">{t('admin.notif.segment')}</label>
                  <select
                    value={campaignForm.segment}
                    onChange={(e) => setCampaignForm({ ...campaignForm, segment: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="all">{adminText(t('admin.notif.allUsers'))}</option>
                    <option value="active_streak">{adminText("Active streak (3+ days)")}</option>
                    <option value="inactive">{adminText("Inactive (3+ days away)")}</option>
                    <option value="high_xp">{adminText("High XP (500+)")}</option>
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-semibold"
              >{actionLabel(adminText(" ✨ Create Campaign "))}</button>
            </form>
          </div>

          {/* Existing campaigns */}
          <div className="bg-white rounded-2xl border border-line">
            <div className="px-6 py-4 border-b">
              <h2 className="text-lg font-semibold">{headingLabel(adminText("Campaigns ("))}{headingLabel(campaigns.length)})</h2>
            </div>
            {campaigns.length === 0 ? (
              <div className="p-8 text-center text-zinc-400">{t('admin.auto.no_campaigns_yet')}</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 text-start text-xs font-semibold text-slate uppercase">
                  <tr>
                    <th className="px-5 py-3">{t('admin.notif.title')}</th>
                    <th className="px-5 py-3">{t('admin.notif.segment')}</th>
                    <th className="px-5 py-3 text-center">{t('admin.notif.status')}</th>
                    <th className="px-5 py-3 text-end">{t('admin.auto.sent')}</th>
                    <th className="px-5 py-3 text-end">{t('admin.notif.failed')}</th>
                    <th className="px-5 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {campaigns.map((c) => (
                    <tr key={c.id} className="hover:bg-zinc-50">
                      <td className="px-5 py-3">
                        <div className="font-semibold">{c.title}</div>
                        <div className="text-xs text-slate">{c.body.slice(0, 60)}</div>
                      </td>
                      <td className="px-5 py-3 text-slate">{c.segment}</td>
                      <td className="px-5 py-3 text-center">
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          c.status === 'sent' ? 'bg-green-100 text-green-700' :
                          c.status === 'sending' ? 'bg-blue-100 text-blue-700' :
                          c.status === 'failed' ? 'bg-red-100 text-red-700' :
                          'bg-zinc-100 text-slate'
                        }`}>
                          {adminText(c.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-end text-green-600 font-semibold">
                        {c.successCount || 0}
                      </td>
                      <td className="px-5 py-3 text-end text-rose-600">
                        {c.failureCount || 0}
                      </td>
                      <td className="px-5 py-3 text-end">
                        {c.status !== 'sent' && (
                          <button
                            onClick={() => handleSendCampaign(c.id)}
                            className="text-xs bg-blue-600 text-white px-3 py-1 rounded mr-1 hover:bg-blue-700"
                          >{actionLabel(t('admin.auto.send'))}</button>
                        )}
                        <button
                          onClick={() => handleDeleteCampaign(c.id)}
                          className="text-xs bg-rose-50 text-rose-600 px-3 py-1 rounded hover:bg-rose-100"
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Settings */}
      {tab === 'settings' && (
        <div className="bg-white rounded-2xl border border-line p-6">
          <h2 className="text-lg font-semibold mb-4">{headingLabel(t('admin.notif.settings'))}</h2>
          <div className="space-y-4 max-w-xl">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm font-medium">{t('admin.notif.pushEnabled')}</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.streakRemindersEnabled}
                onChange={(e) => setSettings({ ...settings, streakRemindersEnabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm">{adminText("🔥 Streak reminders")}</span>
            </label>

            <div className="pl-7">
              <label className="block text-xs font-medium mb-1 text-slate">{t('admin.auto.reminder_hour_24h_server_time')}</label>
              <input
                type="number"
                min="0"
                max="23"
                value={settings.streakReminderHour}
                onChange={(e) => setSettings({ ...settings, streakReminderHour: +e.target.value })}
                className="w-24 px-3 py-2 border rounded-lg"
              />
            </div>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={settings.reEngagementEnabled}
                onChange={(e) => setSettings({ ...settings, reEngagementEnabled: e.target.checked })}
                className="w-4 h-4"
              />
              <span className="text-sm">{adminText("👋 Re-engagement reminders")}</span>
            </label>

            <div className="pl-7">
              <label className="block text-xs font-medium mb-1 text-slate">{t('admin.auto.days_inactive_before_sending')}</label>
              <input
                type="number"
                min="1"
                max="30"
                value={settings.reEngagementDays}
                onChange={(e) => setSettings({ ...settings, reEngagementDays: +e.target.value })}
                className="w-24 px-3 py-2 border rounded-lg"
              />
            </div>

            <button
              onClick={handleSaveSettings}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-semibold"
            >{actionLabel(adminText(" 💾 Save Settings "))}</button>
          </div>
        </div>
      )}

      {/* Log */}
      {tab === 'log' && (
        <div className="bg-white rounded-2xl border border-line overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-zinc-50 text-start text-xs font-semibold text-slate uppercase">
              <tr>
                <th className="px-5 py-3">{t('admin.auto.time')}</th>
                <th className="px-5 py-3">{t('admin.auto.user')}</th>
                <th className="px-5 py-3">{t('admin.notif.title')}</th>
                <th className="px-5 py-3 text-center">{t('admin.notif.status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {log.slice(0, 50).map((row) => (
                <tr key={row.id} className="hover:bg-zinc-50">
                  <td className="px-5 py-3 text-xs text-slate">
                    {new Date(row.sent_at).toLocaleString()}
                  </td>
                  <td className="px-5 py-3 text-ink">{row.username || '—'}</td>
                  <td className="px-5 py-3 text-slate">{row.title}</td>
                  <td className="px-5 py-3 text-center">
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      row.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {adminText(row.status)}
                    </span>
                  </td>
                </tr>
              ))}
              {log.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-zinc-400">{t('admin.auto.no_deliveries_yet')}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, labelKey, value, icon: Icon}) {
  useAdminText();

  const { t } = useLocale();
  const displayLabel = labelKey ? t(labelKey) : label;
  return (
    <div className="bg-white rounded-2xl border border-line p-4">
      <div className="text-2xl mb-1"><Icon size={18} strokeWidth={2} /></div>
      <div className="text-xl font-bold text-ink">{value}</div>
      <div className="text-xs text-slate">{adminText(label)}</div>
    </div>
  );
}
