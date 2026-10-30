import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function LeaderboardConfig() {
  useAdminText();

  const { t } = useLocale();
  const [config, setConfig] = useState(null);
  const [preview, setPreview] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [cRes, pRes] = await Promise.all([
        api.get('/admin/gamification/leaderboard/config'),
        api.get('/admin/gamification/leaderboard/preview'),
      ]);
      setConfig(cRes.data);
      setPreview(pRes.data.entries || []);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/gamification/leaderboard/config', config);
      toast.success(adminText('Saved'));
      load();
    } catch { toast.error(adminText('Failed to save')); }
    finally { setSaving(false); }
  };

  const handleSnapshot = async () => {
    try {
      const res = await api.post('/admin/gamification/leaderboard/snapshot');
      toast.success(adminText(`Snapshot saved: ${res.data.period_key}`));
    } catch { toast.error(adminText('Failed')); }
  };

  if (loading) return <div>{adminText("Loading…")}</div>;

  return (
    <div>
      

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-line p-6">
          <PageTitle as="h2" className="text-xl font-bold mb-4">{headingLabel(t('admin.auto.configuration'))}</PageTitle>
          <div className="space-y-4">
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={config.is_enabled}
                onChange={e => setConfig({ ...config, is_enabled: e.target.checked })} />
              <span className="text-sm font-medium">{t('admin.auto.enable_leaderboard')}</span>
            </label>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.period')}</label>
              <select value={config.period} onChange={e => setConfig({ ...config, period: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg">
                <option value="weekly">{adminText(t('admin.auto.weekly'))}</option>
                <option value="monthly">{adminText(t('admin.auto.monthly'))}</option>
                <option value="all_time">{adminText(t('admin.auto.all_time'))}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.metric')}</label>
              <select value={config.metric} onChange={e => setConfig({ ...config, metric: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg">
                <option value="xp">{adminText(t('admin.auto.xp_earned'))}</option>
                <option value="lessons">{adminText(t('admin.auto.lessons_completed'))}</option>
                <option value="streak">{adminText(t('admin.auto.streak_days'))}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.cohort_size')}</label>
              <input type="number" value={config.cohort_size}
                onChange={e => setConfig({ ...config, cohort_size: +e.target.value })}
                className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <label className="flex items-center gap-3">
              <input type="checkbox" checked={config.show_usernames}
                onChange={e => setConfig({ ...config, show_usernames: e.target.checked })} />
              <span className="text-sm">{t('admin.auto.show_usernames')}</span>
            </label>
            <div className="flex gap-2 pt-2">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {actionLabel(saving ? adminText('Saving…') : adminText('Save Settings'))}
              </button>
              <button onClick={handleSnapshot}
                className="px-4 py-2 rounded-lg bg-purple-100 text-purple-700 hover:bg-purple-200 text-sm">{actionLabel(adminText(" 📸 Snapshot "))}</button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-line p-6">
          <h2  className="text-xl font-bold mb-4">{headingLabel(t('admin.auto.live_preview_top_10'))}</h2>
          <div className="space-y-2">
            {preview.slice(0, 10).map((entry, i) => (
              <div key={entry.id}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  i === 0 ? 'bg-amber-50' : 'bg-zinc-50'
                }`}>
                <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm bg-gray-200">
                  {i + 1}
                </div>
                {config.show_usernames && <div className="flex-1 font-medium">{entry.username}</div>}
                <div className="text-sm font-semibold text-purple-700">
                  {config.metric === 'xp' && `${entry.total_xp}${adminText(" XP")}`}
                  {config.metric === 'lessons' && `${entry.lessons_completed}${adminText(" lessons")}`}
                  {config.metric === 'streak' && `${entry.streak} 🔥`}
                </div>
              </div>
            ))}
            {preview.length === 0 && (
              <p className="text-sm text-slate text-center py-8">{t('admin.auto.no_learners_yet')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
