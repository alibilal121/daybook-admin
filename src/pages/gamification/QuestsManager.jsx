import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { toast } from 'react-toastify';

const QUEST_TYPES = [
  { value: 'complete_lessons', label: 'Complete Lessons' },
  { value: 'earn_xp', label: 'Earn XP' },
  { value: 'correct_answers', label: 'Correct Answers' },
  { value: 'maintain_streak', label: 'Maintain Streak' },
  { value: 'perfect_lessons', label: 'Perfect Lessons' },
];

export default function QuestsManager() {
  useAdminText();

  const { t, lang } = useLocale();
  const [quests, setQuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const emptyForm = {
    id: '', title: '', description: '', icon: '🎯',
    quest_type: 'complete_lessons', target_value: 3, xp_reward: 20, order_number: 0,
  };
  const [form, setForm] = useState(emptyForm);

  const load = async () => {
    try {
      const res = await api.get('/admin/gamification/quests');
      setQuests(res.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/gamification/quests', form);
      toast.success(adminText('Quest created'));
      setShowNew(false);
      setForm(emptyForm);
      load();
    } catch (err) { toast.error(adminText(err.response?.data?.error || 'Failed')); }
  };

  const handleDelete = async (id) => {
    if (!confirm(adminText('Delete this quest?'))) return;
    try {
      await api.delete(`/admin/gamification/quests/${id}`);
      toast.success(adminText('Deleted'));
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  const handleToggle = async (q) => {
    try {
      await api.put(`/admin/gamification/quests/${q.id}`, { is_active: !q.is_active });
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  return (
    <div>
      

      <div className="flex justify-between items-center mb-6">
        <PageTitle as="h2" className="text-2xl font-extrabold tracking-tight">{headingLabel(t('admin.auto.daily_quests'))}</PageTitle>
        <button onClick={() => setShowNew(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(adminText(" + New Quest "))}</button>
      </div>

      {showNew && (
        <div className="bg-white rounded-2xl border border-line p-6 mb-6">
          <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input required placeholder={adminText("ID")} value={form.id}
              onChange={e => setForm({ ...form, id: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input required placeholder={adminText(t('admin.auto.title'))} value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input placeholder={adminText(t('admin.auto.icon'))} value={form.icon}
              onChange={e => setForm({ ...form, icon: e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <select value={form.quest_type}
              onChange={e => setForm({ ...form, quest_type: e.target.value })}
              className="px-3 py-2 border rounded-lg">
              {QUEST_TYPES.map(t => <option key={t.value} value={t.value}>{adminText(t.label)}</option>)}
            </select>
            <input type="number" placeholder={adminText(t('admin.auto.target'))} value={form.target_value}
              onChange={e => setForm({ ...form, target_value: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <input type="number" placeholder={adminText(t('admin.auto.xp_reward'))} value={form.xp_reward}
              onChange={e => setForm({ ...form, xp_reward: +e.target.value })}
              className="px-3 py-2 border rounded-lg" />
            <textarea placeholder={adminText(t('admin.auto.description'))} value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              className="px-3 py-2 border rounded-lg md:col-span-2" rows={2} />
            <div className="md:col-span-2 flex gap-2">
              <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">{actionLabel(adminText(" Create "))}</button>
              <button type="button" onClick={() => setShowNew(false)}
                className="px-4 py-2 rounded-lg bg-zinc-100 hover:bg-gray-200">{actionLabel(t('admin.auto.cancel'))}</button>
            </div>
          </form>
        </div>
      )}

      {loading ? <div>{adminText("Loading…")}</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quests.map(q => (
            <div key={q.id}
              className={`bg-white rounded-2xl border border-line p-5 ${!q.is_active ? 'opacity-60' : ''}`}>
              <div className="flex items-start gap-3 mb-3">
                <div className="text-4xl">{q.icon}</div>
                <div className="flex-1">
                  <div className="font-semibold">{lang === 'ar' ? (q.title_ar || adminText(q.title)) : (q.title_en || q.title)}</div>
                  <div className="text-xs text-slate">{lang === 'ar' ? (q.description_ar || adminText(q.description)) : (q.description_en || q.description)}</div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  q.is_active ? 'bg-green-100 text-green-800' : 'bg-zinc-100 text-slate'
                }`}>{q.is_active ? adminText('Active') : adminText('Off')}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs mb-3">
                <div>
                  <div className="text-slate">{t('admin.auto.target')}</div>
                  <div className="font-medium">{q.target_value} {adminText(QUEST_TYPES.find(type => type.value === q.quest_type)?.label || q.quest_type.replace(/_/g, ' '))}</div>
                </div>
                <div>
                  <div className="text-slate">{t('admin.auto.reward')}</div>
                  <div className="font-medium text-purple-700">+{q.xp_reward}{adminText(" XP")}</div>
                </div>
              </div>
              <div className="flex gap-2 pt-3 mt-3 border-t">
                <button onClick={() => handleToggle(q)}
                  className="flex-1 text-center bg-zinc-50 text-ink py-2 rounded-lg hover:bg-zinc-100 text-xs">
                  {actionLabel(q.is_active ? adminText('Deactivate') : adminText('Activate'))}
                </button>
                <button onClick={() => handleDelete(q.id)}
                  className="px-3 py-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 text-xs">{actionLabel(adminText(" Delete "))}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
