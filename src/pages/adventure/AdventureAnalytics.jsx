import PageTitle from "../../components/ui/PageTitle";
import { actionLabel, headingLabel } from "../../components/ui/labels";
import { adminText, useAdminText } from "../../i18n/adminText";
import { useEffect, useState } from 'react';
import { useLocale } from '../../contexts/LocaleContext';
import { adventureApi } from '../../api/adventure';

const CARD = 'bg-white rounded-2xl border border-line p-5';

function StatCard({ label, value, sub, color = '#10b981' }) {
  useAdminText();

  return (
    <div className={CARD}>
      <div className="text-xs font-bold text-slate uppercase tracking-wide">{adminText(label)}</div>
      <div className="text-2xl font-extrabold tracking-tight mt-2" style={{ color }}>{value}</div>
      {sub && <div className="text-xs text-slate mt-1">{adminText(sub)}</div>}
    </div>
  );
}

function BarRow({ label, value, max, color = '#10b981', suffix = '' }) {
  useAdminText();

  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="mb-3">
      <div className="flex items-center justify-between mb-1 text-sm">
        <span className="font-medium text-ink truncate">{adminText(label)}</span>
        <span className="font-mono text-xs text-slate">{value}{suffix}</span>
      </div>
      <div className="h-3 bg-zinc-100 rounded-full overflow-hidden">
        <div
          className="h-full transition-all rounded-full"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}

function Sparkline({ data, color = '#10b981' }) {
  useAdminText();

  if (!data.length) return null;
  const max = Math.max(...data.map(d => d.finishes), 1);
  const w = 600;
  const h = 60;
  const step = w / Math.max(1, data.length - 1);
  const pts = data.map((d, i) => `${i * step},${h - (d.finishes / max) * h}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-16" preserveAspectRatio="none">
      <polyline
        points={pts}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polyline
        points={`0,${h} ${pts} ${w},${h}`}
        fill={color}
        fillOpacity="0.1"
        stroke="none"
      />
    </svg>
  );
}

export default function AdventureAnalytics() {
  useAdminText();

  const { t } = useLocale();
  const [overview, setOverview] = useState(null);
  const [funnel, setFunnel] = useState(null);
  const [locations, setLocations] = useState([]);
  const [quests, setQuests] = useState([]);
  const [gems, setGems] = useState(null);
  const [daily, setDaily] = useState([]);
  const [top, setTop] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);

  useEffect(() => {
    Promise.all([
      adventureApi.analyticsOverview(),
      adventureApi.analyticsFunnel(),
      adventureApi.analyticsLocations(),
      adventureApi.analyticsQuests(),
      adventureApi.analyticsGems(),
      adventureApi.analyticsDaily(30),
      adventureApi.analyticsTopPlayers(15),
    ]).then(([o, f, l, q, g, d, t]) => {
      setOverview(o); setFunnel(f); setLocations(l);
      setQuests(q); setGems(g); setDaily(d); setTop(t);
    }).catch(e => setErr(e.response?.data?.error || e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-slate">{adminText("Loading analytics…")}</div>;
  if (err) return <div className="p-8 text-rose-600">{adminText("Error: ")}{err}</div>;

  const funnelStages = [
    { key: 'registered',         label: 'Registered users',     color: '#64748b' },
    { key: 'chose_avatar',       label: 'Chose an avatar',      color: '#3b82f6' },
    { key: 'took_first_step',    label: 'Took first step',      color: '#8b5cf6' },
    { key: 'equipped_cosmetic',  label: 'Bought/equipped item', color: '#10b981' },
  ];
  const funnelMax = Number(funnel?.registered || 1);

  const locMax = Math.max(...locations.map(l => Number(l.unlock_count)), 1);

  return (
    <div className="p-8 max-w-6xl">
      <PageTitle as="h1" className="text-2xl font-extrabold text-ink mb-1">{headingLabel(t('admin.auto.adventure_analytics'))}</PageTitle>
      

      {/* Top stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label={adminText(t('admin.auto.enrolled'))} value={overview.enrolled_users} sub={adminText(`of ${overview.total_users} users`)} color="#10b981" />
        <StatCard label={adminText(t('admin.auto.active'))} value={overview.active_users} sub={adminText("took a step")} color="#8b5cf6" />
        <StatCard label={adminText(t('admin.auto.quests_claimed'))} value={overview.quests_claimed} color="#f59e0b" />
        <StatCard label={adminText(t('admin.auto.legendary_items'))} value={overview.legendary_owned} sub={adminText("rarity top tier")} color="#ec4899" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label={adminText(t('admin.auto.total_finishes'))} value={overview.total_finishes} sub={adminText("lessons completed")} color="#06b6d4" />
        <StatCard label={adminText(t('admin.auto.gems_circulating'))} value={Number(overview.gems_in_circulation).toLocaleString()} color="#3b82f6" />
        <StatCard label={adminText(t('admin.auto.locations_published'))} value={overview.published_locations} color="#a855f7" />
        <StatCard label={adminText(t('admin.auto.items_owned'))} value={overview.items_owned} sub={adminText("all players")} color="#10b981" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Funnel */}
        <div className={CARD}>
          <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.enrollment_funnel'))}</h2>
          {funnelStages.map(stage => (
            <BarRow
              key={stage.key}
              label={adminText(stage.label)}
              value={Number(funnel[stage.key])}
              max={funnelMax}
              color={stage.color}
            />
          ))}
        </div>

        {/* Gem economy */}
        <div className={CARD}>
          <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.gem_economy'))}</h2>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <div className="text-xs text-slate uppercase font-bold">{t('admin.auto.earned')}</div>
              <div className="text-2xl font-extrabold text-emerald-600 mt-1">
                +{Number(gems?.total_earned || 0).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate uppercase font-bold">{t('admin.auto.spent')}</div>
              <div className="text-2xl font-extrabold text-rose-600 mt-1">
                −{Number(gems?.total_spent || 0).toLocaleString()}
              </div>
            </div>
          </div>
          <div className="border-t border-line pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate">{t('admin.auto.cosmetic_purchases')}</span>
              <span className="font-bold">{gems?.cosmetic_purchases}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate">{t('admin.auto.gems_on_cosmetics')}</span>
              <span className="font-bold">{Number(gems?.cosmetic_gems_spent || 0).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate">{t('admin.auto.users_affected')}</span>
              <span className="font-bold">{gems?.users_affected}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Location funnel */}
      <div className={`${CARD} mb-8`}>
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.location_unlock_rates'))}</h2>
        {locations.map(l => (
          <BarRow
            key={l.id}
            label={adminText(`${l.unlock_order}. ${l.title_en}${l.title_ar ? ` · ${l.title_ar}` : ''}`)}
            value={Number(l.unlock_count)}
            max={locMax}
            color="#06b6d4"
            suffix=" users"
          />
        ))}
      </div>

      {/* Daily activity */}
      <div className={`${CARD} mb-8`}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate uppercase tracking-wide">{headingLabel(t('admin.auto.daily_activity_last_30_days'))}</h2>
          <span className="text-xs text-slate">
            {daily.reduce((a, d) => a + d.finishes, 0)}{adminText(" total finishes ")}</span>
        </div>
        <Sparkline data={daily} color="#8b5cf6" />
        <div className="flex justify-between text-[10px] text-slate mt-2">
          <span>{daily[0]?.day}</span>
          <span>{daily[daily.length - 1]?.day}</span>
        </div>
      </div>

      {/* Quest stats */}
      <div className={`${CARD} mb-8`}>
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.quest_completion_rates'))}</h2>
        <div className="space-y-3">
          {quests.map(q => {
            const pct = Number(funnel?.chose_avatar || 1) > 0
              ? Math.round((Number(q.claimed_count) / Number(funnel.chose_avatar)) * 100)
              : 0;
            return (
              <div key={q.id} className="flex items-center gap-4">
                <div className="w-56 shrink-0">
                  <div className="font-medium text-sm truncate">{q.title_en}</div>
                  <div className="text-xs text-slate uppercase">{q.chain_group}</div>
                </div>
                <div className="flex-1 h-3 bg-zinc-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
                <div className="w-24 text-end font-mono text-xs">
                  {q.claimed_count} <span className="text-slate">({pct}%)</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top players */}
      <div className={CARD}>
        <h2 className="text-sm font-bold text-slate uppercase tracking-wide mb-4">{headingLabel(t('admin.auto.top_players_last_30_days'))}</h2>
        {top.length === 0 ? (
          <p className="text-sm text-slate">{t('admin.auto.no_activity_yet')}</p>
        ) : (
          <table className="w-full">
            <thead className="text-start text-xs text-slate uppercase">
              <tr>
                <th className="pb-2">#</th>
                <th className="pb-2">{t('admin.auto.user')}</th>
                <th className="pb-2 text-end">{t('admin.auto.finishes')}</th>
                <th className="pb-2 text-end">{t('admin.auto.locations')}</th>
                <th className="pb-2 text-end">{t('admin.auto.quests')}</th>
                <th className="pb-2 text-end">{t('admin.auto.items')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {top.map((p, i) => (
                <tr key={p.id}>
                  <td className="py-2 text-slate font-bold">{i + 1}</td>
                  <td className="py-2 font-medium">{p.username}</td>
                  <td className="py-2 text-end font-mono">{p.finishes}</td>
                  <td className="py-2 text-end font-mono">{p.locations_unlocked}</td>
                  <td className="py-2 text-end font-mono">{p.quests_claimed}</td>
                  <td className="py-2 text-end font-mono">{p.items}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
