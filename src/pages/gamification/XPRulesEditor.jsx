import { useLocale } from '../../contexts/LocaleContext';
import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../../api/client';

// Map the backend categories to friendly section headers.
const CATEGORY_META = {
  lesson:     { label: 'Language — Lessons',       hint: 'XP for finishing lessons, checkpoints, and unit bonuses.', colour: 'emerald' },
  exercise:   { label: 'Language — Exercises',     hint: 'XP for each correct exercise answer.',                      colour: 'emerald' },
  bonus:      { label: 'Language — Bonuses',       hint: 'One-off and milestone bonuses.',                            colour: 'emerald' },
  streak:     { label: 'Streaks',                  hint: 'Daily / weekly / monthly streak rewards.',                  colour: 'amber' },
  school:     { label: 'School',                   hint: 'Rewards for the school / curriculum track.',                colour: 'sky' },
  adventure:  { label: 'Adventure World',          hint: 'Gates, replay, and location unlocks.',                      colour: 'violet' },
  social:     { label: 'Social & Extras',          hint: 'Side quests, roleplay, radio, speaking.',                   colour: 'rose' },
  quest:      { label: 'Quests',                   hint: 'Daily quest rewards.',                                      colour: 'slate' },
  achievement:{ label: 'Achievements',             hint: 'Achievement unlocks.',                                      colour: 'slate' },
  economy:    { label: 'Economy',                  hint: 'Gem and currency rules.',                                   colour: 'slate' },
};

const ORDER = ['lesson','exercise','bonus','streak','school','adventure','social','quest','achievement','economy'];

export default function XPRulesEditor() {
  useAdminText();

  const { lang } = useLocale();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(null);

  const load = async () => {
    try {
      const res = await api.get('/admin/gamification/xp-rules');
      setRules(res.data);
    } catch { toast.error(adminText('Failed to load')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (id, value) => setEdits({ ...edits, [id]: value });

  const handleSave = async (rule) => {
    const raw = edits[rule.id];
    const xp_value = raw === '' ? NaN : Number(raw);
    if (!Number.isSafeInteger(xp_value) || xp_value < 0) return toast.error(adminText('Enter a non-negative number'));

    setSaving(rule.id);
    try {
      await api.put(`/admin/gamification/xp-rules/${rule.id}`, { xp_value });
      toast.success(adminText(rule.label) + ' → ' + xp_value);
      const next = { ...edits };
      delete next[rule.id];
      setEdits(next);
      load();
    } catch {
      toast.error(adminText('Failed to save'));
    } finally {
      setSaving(null);
    }
  };

  const handleToggle = async (rule) => {
    try {
      await api.put(`/admin/gamification/xp-rules/${rule.id}`, { is_active: !rule.is_active });
      load();
    } catch { toast.error(adminText('Failed')); }
  };

  // group rules
  const grouped = rules.reduce((acc, r) => {
    const k = r.category || 'lesson';
    (acc[k] ||= []).push(r);
    return acc;
  }, {});

  const totalActive = rules.filter(r => r.is_active).length;

  return (
    <div className="max-w-4xl mx-auto">

      {/* breadcrumb */}
      

      {/* header */}
      <div className="mb-6">
        <PageTitle as="h1" className="text-2xl font-extrabold tracking-tight text-zinc-900">{headingLabel(adminText("Rewards (master)"))}</PageTitle>
        
        <div className="mt-2 text-xs text-zinc-400">
          {lang === 'ar' ? totalActive + ' من أصل ' + rules.length + ' قاعدة مفعّلة' : totalActive + ' of ' + rules.length + ' rules active'}</div>
      </div>

      {loading ? (
        <div className="p-8 text-zinc-400 text-sm">{adminText("Loading…")}</div>
      ) : (
        <div className="space-y-6">
          {ORDER.filter(k => grouped[k]?.length).map(cat => {
            const meta = CATEGORY_META[cat] || { label: cat, hint: '', colour: 'slate' };
            return (
              <section key={cat}>
                <div className="mb-2">
                  <h2 className="text-sm font-semibold text-zinc-800">{headingLabel(adminText(meta.label))}</h2>
                  
                </div>
                <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
                      <tr>
                        <th className="text-start px-4 py-2 font-medium">{adminText("Rule")}</th>
                        
                        <th className="text-end px-4 py-2 font-medium w-32">{adminText("XP value")}</th>
                        <th className="text-center px-4 py-2 font-medium w-24">{adminText("Active")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grouped[cat].map(r => {
                        const pending = edits[r.id];
                        const changed = pending !== undefined && parseInt(pending, 10) !== r.xp_value;
                        return (
                          <tr key={r.id} className="border-t border-zinc-100">
                            <td className="px-4 py-2">
                              <div className="font-medium text-zinc-800">{adminText(r.label)}</div>
                              
                            </td>
                            
                            <td className="px-4 py-2 text-end">
                              <div className="inline-flex items-center gap-1">
                                <input
                                  aria-label={adminText("XP value") + ": " + adminText(r.label)}
                                  type="number"
                                  min="0"
                                  value={pending !== undefined ? pending : r.xp_value}
                                  onChange={(e) => handleChange(r.id, e.target.value)}
                                  className="w-20 border border-zinc-200 rounded-lg px-2 py-1 text-sm text-end tabular-nums focus:outline-none focus:border-emerald-500"
                                />
                                {changed && (
                                  <button
                                    onClick={() => handleSave(r)}
                                    disabled={saving === r.id}
                                    className="text-xs px-2 py-1 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    {actionLabel(saving === r.id ? '…' : adminText('Save'))}
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2 text-center">
                              <button
                                role="switch"
                                aria-checked={!!r.is_active}
                                aria-label={adminText(r.label)}
                                onClick={() => handleToggle(r)}
                                className={`w-9 h-5 rounded-full transition-colors relative ${
                                  r.is_active ? 'bg-emerald-500' : 'bg-zinc-300'
                                }`}
                                title={adminText(r.is_active ? 'Active — click to disable' : 'Disabled — click to enable')}
                              >
                                <span
                                  className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-all ${
                                    r.is_active ? 'left-[18px]' : 'left-0.5'
                                  }`}
                                />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
