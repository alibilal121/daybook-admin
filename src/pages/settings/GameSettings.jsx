import { useEffect, useMemo, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { toast } from 'react-toastify';
import api from '../../api/client';

const DEFAULTS = {
  hearts_max: 5,
  hearts_refill_minutes: 30,
  hearts_refill_amount: 1,
  hearts_refill_cost_xp: 0,
  adventure_cross_book_wave: 5,
  free_daily_lessons: 0,
  pro_grace_days: 3,
  daily_reset_utc_offset: 3,
};

const FIELDS = [
  {
    key: 'hearts_max',
    label: 'Maximum hearts',
    hint: 'How many hearts a learner can hold. This is the cap shown in the app.',
    min: 1, max: 99, unit: 'hearts',
  },
  {
    key: 'hearts_refill_minutes',
    label: 'Minutes per refill',
    hint: 'How long to wait for the next heart. Set 0 to disable waiting (hearts never run out).',
    min: 0, max: 1440, unit: 'min',
  },
  {
    key: 'hearts_refill_amount',
    label: 'Hearts per refill',
    hint: 'How many hearts are granted each time the timer fires.',
    min: 1, max: 10, unit: 'hearts',
  },
  {
    key: 'hearts_refill_cost_xp',
    label: 'Instant refill cost (XP)',
    hint: 'Cost in XP to refill immediately. 0 = the Refill button is disabled (timer-only).',
    min: 0, max: 10000, unit: 'XP',
  },
  {
    key: 'adventure_cross_book_wave',
    label: 'Adventure — cross-book gate wave',
    hint: 'After every N gates passed in one subject, the next gate stays locked until the student also passes N gates in another subject. Set 0 to disable the rule.',
    min: 0, max: 20, unit: 'gates',
  },
  {
    key: 'free_daily_lessons',
    label: 'Free plan - new lessons per day',
    hint: 'How many NEW lessons a free learner can open each day. 0 = no limit (nothing changes). A lesson opened today stays open all day. Pro members, staff and purchased courses are never limited.',
    min: 0, max: 50, unit: 'lessons',
  },
  {
    key: 'daily_reset_utc_offset',
    label: 'Day starts at (UTC offset)',
    hint: 'The learner day starts at midnight at this UTC offset. 3 = Baghdad.',
    min: -12, max: 14, unit: 'hours',
  },
  {
    key: 'pro_grace_days',
    label: 'Pro grace period after a failed payment',
    hint: 'Days a Pro member keeps Pro while the bank retries the card.',
    min: 0, max: 30, unit: 'days',
  },
];

const PRESETS = [
  {
    label: 'Duolingo style (5 / 30min / 1)',
    values: { hearts_max: 5, hearts_refill_minutes: 30, hearts_refill_amount: 1, hearts_refill_cost_xp: 0 },
  },
  {
    label: 'Relaxed (10 / 15min / 1)',
    values: { hearts_max: 10, hearts_refill_minutes: 15, hearts_refill_amount: 1, hearts_refill_cost_xp: 0 },
  },
  {
    label: 'Generous (20 / 10min / 2)',
    values: { hearts_max: 20, hearts_refill_minutes: 10, hearts_refill_amount: 2, hearts_refill_cost_xp: 0 },
  },
  {
    label: 'Paid refill (5 / 30min / 50XP)',
    values: { hearts_max: 5, hearts_refill_minutes: 30, hearts_refill_amount: 1, hearts_refill_cost_xp: 50 },
  },
];

export default function GameSettings() {
  const { t } = useLocale();
  const [settings, setSettings] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    api.get('/settings/game')
      .then((r) => setSettings({ ...DEFAULTS, ...(r.data || {}) }))
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const update = (key, v) => {
    setSettings((s) => ({ ...s, [key]: v }));
    setDirty(true);
  };

  const save = async () => {
    setSaving(true);
    try {
      const r = await api.put('/settings/game', settings);
      setSettings({ ...DEFAULTS, ...(r.data || {}) });
      setDirty(false);
      toast.success('Saved — live for every client');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setSettings(DEFAULTS);
    setDirty(true);
  };

  const summary = useMemo(() => {
    const { hearts_max, hearts_refill_minutes, hearts_refill_amount, hearts_refill_cost_xp } = settings;
    if (!hearts_max) return 'Set a maximum heart count to see the effective rule.';
    if (hearts_refill_minutes === 0) {
      return `Learners have ${hearts_max} hearts and unlimited attempts — waiting is disabled.`;
    }
    const paid = hearts_refill_cost_xp > 0
      ? ` Instant refill costs ${hearts_refill_cost_xp} XP.`
      : ' Instant refill is disabled (timer only).';
    return `Learners regain ${hearts_refill_amount} heart(s) every ${hearts_refill_minutes} min, up to ${hearts_max}.${paid}`;
  }, [settings]);

  if (loading) return <div className="p-8 text-slate">Loading…</div>;

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-extrabold text-ink mb-1">{t('admin.auto.game_settings')}</h1>
      <p className="text-slate mb-6">
        Control how hearts and refills work for all learners. Changes apply
        immediately to every client (web and mobile).
      </p>

      <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 mb-6">
        <div className="text-xs font-bold text-emerald-700 uppercase mb-1">{t('admin.auto.current_rule')}</div>
        <div className="text-sm text-emerald-900">{summary}</div>
      </div>

      <div className="bg-white rounded-2xl border border-line p-6 space-y-6">
        {FIELDS.map((f) => (
          <Field
            key={f.key}
            {...f}
            value={settings[f.key]}
            onChange={(v) => update(f.key, v)}
          />
        ))}

        <div className="pt-2 border-t border-line">
          <div className="text-xs font-bold text-slate uppercase mb-3 mt-4">{t('admin.auto.quick_presets')}</div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => { setSettings(p.values); setDirty(true); }}
                className="px-3 h-9 rounded-lg border border-line text-xs font-semibold
                           text-ink hover:bg-zinc-50 transition"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 flex items-center gap-3">
          <button
            onClick={save}
            disabled={saving || !dirty}
            className="h-12 px-8 rounded-xl bg-emerald-600 text-white font-extrabold
                       hover:bg-emerald-700 disabled:opacity-50 transition"
          >
            {saving ? 'Saving…' : dirty ? 'Save settings' : 'Saved'}
          </button>
          <button
            onClick={reset}
            disabled={saving}
            className="h-12 px-6 rounded-xl border border-line font-bold text-ink
                       hover:bg-zinc-50 transition"
          >{t('admin.auto.reset_to_defaults')}</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, hint, value, onChange, min, max, unit }) {
  const invalid = value === '' || value < min || value > max;
  return (
    <div>
      <label className="block text-sm font-bold text-ink mb-1">{label}</label>
      <p className="text-xs text-slate mb-2">{hint}</p>
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={value ?? ''}
          min={min}
          max={max}
          onChange={(e) =>
            onChange(e.target.value === '' ? '' : Number(e.target.value))
          }
          className={`w-40 h-11 px-3 rounded-xl border-2 font-bold text-ink
                     focus:outline-none transition
                     ${invalid
                       ? 'border-red-400 focus:border-red-500'
                       : 'border-line focus:border-emerald-500'}`}
        />
        {unit && <span className="text-xs text-slate">{unit}</span>}
        <span className="text-xs text-slate">({min}–{max})</span>
      </div>
      {invalid && (
        <p className="text-xs text-red-600 mt-1">
          Value must be between {min} and {max}.
        </p>
      )}
    </div>
  );
}
