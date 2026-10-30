import { Users } from 'lucide-react';
import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import api from '../../api/client';
import { toast } from 'react-toastify';

const CRITERIA_TYPES = [
  { value: 'lessons_completed', label: 'Lessons Completed' },
  { value: 'days_streak', label: 'Day Streak' },
  { value: 'xp_earned', label: 'XP Earned' },
  { value: 'units_completed', label: 'Units Completed' },
];

export default function AchievementsManager() {
  useAdminText();

  const { t } = useLocale();
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState(null);
  const emptyForm = {
    id: '', name: '', description: '', icon: '🏆',
    criteria_type: 'lessons_completed', criteria_value: 1, xp_reward: 50,
    order_number: 0, is_active: true,
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/insights/achievements');
      setAchievements(res.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await api.put(`/admin/insights/achievements/${editing}`, form);
        toast.success(adminText('Updated'));
      } else {
        await api.post('/admin/insights/achievements', form);
        toast.success(adminText('Created'));
      }
      setShowNew(false);
      setEditing(null);
      setForm(emptyForm);
      load();
    } catch (err) { toast.error(adminText(err.response?.data?.error || 'Failed')); }
  };

  const handleEdit = (a) => {
    setForm({
      id: a.id, name: a.name, description: a.description, icon: a.icon,
      criteria_type: a.criteria_type, criteria_value: a.criteria_value,
      xp_reward: a.xp_reward, order_number: a.order_number, is_active: a.is_active,
    });
    setEditing(a.id);
    setShowNew(true);
  };

  const handleDelete = async (id) => {
    if (!confirm(adminText('Delete this achievement?'))) return;
    try {
      await api.delete(`/admin/insights/achievements/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const handleToggle = async (a) => {
    try {
      await api.put(`/admin/insights/achievements/${a.id}`, { is_active: !a.is_active });
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.achievements'))}</PageTitle>
        </div>
        <button onClick={() => { setShowNew(true); setEditing(null); setForm(emptyForm); }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(adminText(" + New Achievement "))}</button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">
            {editing ? adminText('Edit Achievement') : adminText('New Achievement')}
          </h3>
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={adminText(t('admin.auto.id_e_g_streak_100'))} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" disabled={!!editing} />
            <input required placeholder={adminText(t('admin.auto.name'))} value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText(t('admin.auto.icon_emoji'))} value={form.icon}
              onChange={e => setForm({ ...form, icon: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={form.criteria_type}
              onChange={e => setForm({ ...form, criteria_type: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              {CRITERIA_TYPES.map(t => <option key={t.value} value={t.value}>{adminText(t.label)}</option>)}
            </select>
            <input type="number" placeholder={adminText(t('admin.auto.criteria_value'))} value={form.criteria_value}
              onChange={e => setForm({ ...form, criteria_value: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={adminText(t('admin.auto.xp_reward'))} value={form.xp_reward}
              onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea placeholder={adminText(t('admin.auto.description'))} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.is_active}
                onChange={e => setForm({ ...form, is_active: e.target.checked })} />
              <span>{t('admin.auto.active')}</span>
            </label>
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                {actionLabel(editing ? adminText('Save Changes') : adminText('Create'))}
              </button>
              <button type="button" onClick={() => { setShowNew(false); setEditing(null); }}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('admin.auto.cancel'))}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {achievements.map(a => (
            <div key={a.id}
              className={`bg-white rounded-2xl border border-line p-5 ${!a.is_active ? 'opacity-60' : ''}`}>
              <div className="flex items-start gap-3">
                <div className="text-4xl">{a.icon}</div>
                <div className="flex-1">
                  <div className="font-semibold">{adminText(a.name)}</div>
                  <div className="text-xs text-slate mt-0.5">{adminText(a.description)}</div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  a.is_active ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-slate'
                }`}>
                  {a.is_active ? adminText('Active') : adminText('Inactive')}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs mt-4">
                <div>
                  <div className="text-slate">{t('admin.auto.trigger')}</div>
                  <div className="font-medium">{a.criteria_value} {adminText(a.criteria_type.replace(/_/g, ' '))}</div>
                </div>
                <div>
                  <div className="text-slate">{t('admin.auto.reward')}</div>
                  <div className="font-medium text-pine">+{a.xp_reward}{adminText(" XP")}</div>
                </div>
              </div>
              <div className="text-xs text-slate mt-3 flex items-center gap-1.5">
                <Users size={14} aria-hidden="true" /> {a.unlocked_by || 0}{adminText(" learners earned this ")}</div>
              <div className="flex gap-2 pt-3 mt-3 border-t">
                <button onClick={() => handleEdit(a)}
                  className="flex-1 text-center bg-blue-50 text-blue-700 py-2 rounded-lg hover:bg-blue-100 text-xs">{actionLabel(adminText(" Edit "))}</button>
                <button onClick={() => handleToggle(a)}
                  className="flex-1 text-center bg-zinc-50 text-ink py-2 rounded-lg hover:bg-zinc-100 text-xs">
                  {actionLabel(a.is_active ? adminText('Deactivate') : adminText('Activate'))}
                </button>
                <button onClick={() => handleDelete(a.id)}
                  className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs">{actionLabel(adminText(" Delete "))}</button>
              </div>
            </div>
          ))}
          {achievements.length === 0 && (
            <div className="col-span-full bg-white rounded-2xl border border-line p-12 text-center text-slate">{t('admin.auto.no_achievements_yet_create_one_to_reward_your_learners')}</div>
          )}
        </div>
      )}
    </div>
  );
}
