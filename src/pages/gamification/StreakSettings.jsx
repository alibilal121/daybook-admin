import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

export default function StreakSettings() {
  useAdminText();

  const { t } = useLocale();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/gamification/streak-settings')
      .then(res => setSettings(res.data))
      .catch(() => toast.error(adminText('Failed to load')))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/admin/gamification/streak-settings', settings);
      toast.success(adminText('Saved'));
    } catch { toast.error(adminText('Failed')); }
    finally { setSaving(false); }
  };

  if (loading) return <div>{adminText("Loading…")}</div>;

  return (
    <div>
      

      <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight mb-2">{headingLabel(t('admin.auto.streak_settings'))}</PageTitle>
      

      <div className="bg-white rounded-2xl border border-line p-6 max-w-2xl">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.minimum_xp_to_keep_a_streak')}</label>
            <input type="number" min="0" value={settings.min_xp_for_streak}
              onChange={e => setSettings({ ...settings, min_xp_for_streak: +e.target.value })}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <label className="flex items-center gap-3">
            <input type="checkbox" checked={settings.allow_freeze}
              onChange={e => setSettings({ ...settings, allow_freeze: e.target.checked })} />
            <span className="text-sm font-medium">{t('admin.auto.allow_freezing_a_streak')}</span>
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.max_freezes')}</label>
              <input type="number" min="0" value={settings.freeze_max}
                onChange={e => setSettings({ ...settings, freeze_max: +e.target.value })}
                className="w-full px-3 py-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t('admin.auto.freeze_cost_gems')}</label>
              <input type="number" min="0" value={settings.freeze_cost_gems}
                onChange={e => setSettings({ ...settings, freeze_cost_gems: +e.target.value })}
                className="w-full px-3 py-2 border rounded-lg" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">{t('admin.auto.reminder_hour_0_23')}</label>
            <input type="number" min="0" max="23" value={settings.reminder_hour}
              onChange={e => setSettings({ ...settings, reminder_hour: +e.target.value })}
              className="w-full px-3 py-2 border rounded-lg" />
          </div>
          <button onClick={handleSave} disabled={saving}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50">
            {actionLabel(saving ? adminText('Saving…') : adminText('Save Settings'))}
          </button>
        </div>
      </div>
    </div>
  );
}
