import { PageTitle } from '../../components/ui';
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
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [edits, setEdits] = useState({});
  const [saving, setSaving] = useState(null);

  const load = async () => {
    try {
      const res = await api.get('/admin/gamification/xp-rules');
      setRules(res.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleChange = (id, value) => setEdits({ ...edits, [id]: value });

  const handleSave = async (rule) => {
    const raw = edits[rule.id];
    const xp_value = parseInt(raw, 10);
    if (isNaN(xp_value) || xp_value < 0) return toast.error('Enter a non-negative number');

    setSaving(rule.id);
    try {
      await api.put(`/admin/gamification/xp-rules/${rule.id}`, { xp_value });
      toast.success(`${rule.label} → ${xp_value}`);
      const next = { ...edits };
      delete next[rule.id];
      setEdits(next);
      load();
    } catch {
      toast.error('Failed to save');
    } finally {
      setSaving(null);
    }
  };

  const handleToggle = async (rule) => {
    try {
      await api.put(`/admin/gamification/xp-rules/${rule.id}`, { is_active: !rule.is_active });
      load();
    } catch { toast.error('Failed'); }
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
      <div className="text-sm text-zinc-500 mb-4">
        <Link to="/gamification" className="hover:text-emerald-600">Economy &amp; Game</Link>
        <span className="mx-2">/</span>
        <span className="text-zinc-800">Rewards (master)</span>
      </div>

      {/* header */}
      <div className="mb-6">
        <PageTitle as="h1">Rewards (master)</PageTitle>
        <p className="text-sm text-zinc-500 mt-1">
          One screen for every XP and gem amount in the app — language, school, adventure, side quests, roleplay, radio, and speaking.
          Changes apply immediately across every system.
        </p>
        <div className="mt-2 text-xs text-zinc-400">
          {totalActive} of {rules.length} rules active
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-zinc-400 text-sm">Loading…</div>
      ) : (
        <div className="space-y-6">
          {ORDER.filter(k => grouped[k]?.length).map(cat => {
            const meta = CATEGORY_META[cat] || { label: cat, hint: '', colour: 'slate' };
            return (
              <section key={cat}>
                <div className="mb-2">
                  <h2 className="text-sm font-semibold text-zinc-800">{meta.label}</h2>
                  {meta.hint && <p className="text-xs text-zinc-500 mt-0.5">{meta.hint}</p>}
                </div>
                <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-zinc-50 text-zinc-500 text-xs uppercase tracking-wide">
                      <tr>
                        <th className="text-left px-4 py-2 font-medium">Rule</th>
                        <th className="text-left px-4 py-2 font-medium">Action type</th>
                        <th className="text-right px-4 py-2 font-medium w-32">XP value</th>
                        <th className="text-center px-4 py-2 font-medium w-24">Active</th>
                      </tr>
                    </thead>
                    <tbody>
                      {grouped[cat].map(r => {
                        const pending = edits[r.id];
                        const changed = pending !== undefined && parseInt(pending, 10) !== r.xp_value;
                        return (
                          <tr key={r.id} className="border-t border-zinc-100">
                            <td className="px-4 py-2">
                              <div className="font-medium text-zinc-800">{r.label}</div>
                              {r.description && <div className="text-xs text-zinc-400 mt-0.5">{r.description}</div>}
                            </td>
                            <td className="px-4 py-2 font-mono text-xs text-zinc-500">{r.action_type}</td>
                            <td className="px-4 py-2 text-right">
                              <div className="inline-flex items-center gap-1">
                                <input
                                  type="number"
                                  min="0"
                                  value={pending !== undefined ? pending : r.xp_value}
                                  onChange={(e) => handleChange(r.id, e.target.value)}
                                  className="w-20 border border-zinc-200 rounded-lg px-2 py-1 text-sm text-right tabular-nums focus:outline-none focus:border-emerald-500"
                                />
                                {changed && (
                                  <button
                                    onClick={() => handleSave(r)}
                                    disabled={saving === r.id}
                                    className="text-xs px-2 py-1 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    {saving === r.id ? '…' : 'Save'}
                                  </button>
                                )}
                              </div>
                            </td>
                            <td className="px-4 py-2 text-center">
                              <button
                                onClick={() => handleToggle(r)}
                                className={`w-9 h-5 rounded-full transition-colors relative ${
                                  r.is_active ? 'bg-emerald-500' : 'bg-zinc-300'
                                }`}
                                title={r.is_active ? 'Active — click to disable' : 'Disabled — click to enable'}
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
