import { Fragment, useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, ExternalLink, Pause, Play } from 'lucide-react';
import { STATES } from './officeModel';
import { TIERS, CLASS_HELP, STEPS, stageOf, ghUrl, worklogUrl, activityOf } from './hubData';
import { Bar, Chip, CopyButton, Empty } from './ui';
import { useLocale } from '../../contexts/LocaleContext';

// Same rule as the API (validateRegistryPatch in erydu-api/services/agentOfficeService.js).
const GH_LOGIN = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;

export default function RosterTab({ agents, update, goto, error }) {
  const { isRtl } = useLocale();
  const [tier, setTier] = useState('');
  const [stage, setStage] = useState('');
  const [pilot, setPilot] = useState(false);
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [loginErr, setLoginErr] = useState({});

  const rows = useMemo(() => agents.filter((a) => {
    if (tier && a.tier !== tier) return false;
    if (pilot && !a.pilot) return false;
    if (stage && stageOf(a.setup).label !== stage) return false;
    const s = q.trim().toLowerCase();
    return !s || `${a.agent} ${a.name} ${a.room} ${a.github_login || ''}`.toLowerCase().includes(s);
  }), [agents, tier, stage, pilot, q]);

  const setErr = (agent, msg) => setLoginErr((m) => {
    if (!msg) { if (!(agent in m)) return m; const { [agent]: _drop, ...rest } = m; return rest; }
    return { ...m, [agent]: msg };
  });

  const commitLogin = (a, input) => {
    const val = input.value.trim();
    if (val && !GH_LOGIN.test(val)) {
      setErr(a.agent, 'Not a valid GitHub username (letters, numbers and single hyphens, up to 39 characters).');
      input.value = a.github_login || '';
      return;
    }
    setErr(a.agent, null);
    if ((a.github_login || '') !== val) update(a.agent, { github_login: val || null });
  };

  return (
    <div className="space-y-3">
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <div className="flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search agent, room or account" className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm w-64" aria-label="Search" />
        <select value={tier} onChange={(e) => setTier(e.target.value)} className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm" aria-label="Group">
          <option value="">All groups</option>
          {Object.entries(TIERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select value={stage} onChange={(e) => setStage(e.target.value)} className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm" aria-label="Setup stage">
          <option value="">Any setup stage</option>
          <option>Not started</option><option>In progress</option><option>Complete</option>
        </select>
        <label className="inline-flex items-center gap-1.5 text-sm"><input type="checkbox" checked={pilot} onChange={(e) => setPilot(e.target.checked)} /> First 10 only</label>
        <span className="ms-auto text-sm text-slate">{rows.length} of {agents.length} agents</span>
      </div>

      {rows.length === 0 ? <Empty>No agent matches these filters.</Empty> : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="min-w-full text-sm">
            <thead className="bg-stone-50 text-start text-xs uppercase tracking-wide text-slate">
              <tr>
                <th className="p-3 w-8"><span className="sr-only">Details</span></th>
                <th className="p-3">Agent</th>
                <th className="p-3">Group</th>
                <th className="p-3">Class</th>
                <th className="p-3">Now</th>
                <th className="p-3">Last activity</th>
                <th className="p-3">Tasks today</th>
                <th className="p-3">GitHub account</th>
                <th className="p-3">Setup</th>
                <th className="p-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((a) => {
                const st = stageOf(a.setup);
                const used = a.budget.tasks_used;
                const isOpen = open === a.agent;
                return (
                  <Fragment key={a.agent}>
                    <tr className={`border-t border-line ${a.paused ? 'opacity-60' : ''}`}>
                      <td className="p-3">
                        <button type="button" onClick={() => setOpen(isOpen ? null : a.agent)} aria-label={`Details for ${a.agent}`} aria-expanded={isOpen} className="text-slate">
                          {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} className={isRtl ? 'rotate-180' : ''} />}
                        </button>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{a.emoji}</span>
                          <div>
                            <div className="font-medium">{a.name.replace(/^F\d+\s+/, '')}</div>
                            <div className="text-xs text-slate"><code dir="ltr">{a.agent}</code> · {a.room}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-3 whitespace-nowrap">{TIERS[a.tier]}</td>
                      <td className="p-3 whitespace-nowrap"><Chip tone={a.klass === 'A' ? 'red' : a.klass === 'C' ? 'blue' : 'gray'} title={CLASS_HELP[a.klass]}>{a.klass} · {a.points} pts</Chip></td>
                      <td className="p-3 whitespace-nowrap">
                        {a.paused ? <Chip tone="amber">Paused</Chip> : (
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATES[a.state].color }} />
                            {STATES[a.state].label}
                          </span>
                        )}
                      </td>
                      <td className="p-3 whitespace-nowrap">{(() => { const act = activityOf(a); return <Chip tone={act.tone}>{act.label}</Chip>; })()}</td>
                      <td className="p-3"><Bar value={used} max={a.budget.tasks_cap} over={used > a.budget.tasks_cap} /></td>
                      <td className="p-3">
                        <input
                          defaultValue={a.github_login || ''}
                          key={`${a.agent}-${a.github_login || ''}`}
                          onChange={() => { if (loginErr[a.agent]) setErr(a.agent, null); }}
                          onBlur={(e) => commitLogin(a, e.currentTarget)}
                          onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                          placeholder="not created"
                          aria-label={`GitHub account of ${a.agent}`}
                          aria-invalid={loginErr[a.agent] ? 'true' : undefined}
                          aria-describedby={loginErr[a.agent] ? `login-err-${a.agent}` : undefined}
                          className="w-40 rounded border border-line px-2 py-1 text-sm"
                        />
                        {loginErr[a.agent] && <div id={`login-err-${a.agent}`} role="alert" className="mt-1 max-w-56 text-xs text-red-700">{loginErr[a.agent]}</div>}
                      </td>
                      <td className="p-3"><Bar value={st.done} max={st.total} color={st.done === st.total ? '#16a34a' : '#d97706'} label={`${st.done}/${st.total}`} /></td>
                      <td className="p-3 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => update(a.agent, { paused: !a.paused })}
                          title={a.paused ? 'Mark as active' : 'Mark as paused (also delete its scheduled task)'}
                          className="inline-flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-xs hover:bg-stone-50"
                        >
                          {a.paused ? <Play size={12} /> : <Pause size={12} />} {a.paused ? 'Resume' : 'Pause'}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="border-t border-line bg-stone-50">
                        <td />
                        <td colSpan={9} className="p-4">
                          <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                              <div><span className="text-xs uppercase text-slate">Mission</span><p>{a.mission}</p></div>
                              <div><span className="text-xs uppercase text-slate">Never</span><p>{a.never}</p></div>
                              <div><span className="text-xs uppercase text-slate">Hands off to</span><p>{a.hands}</p></div>
                              <div><span className="text-xs uppercase text-slate">Schedule</span><p>{a.schedule}</p></div>
                            </div>
                            <div className="space-y-2">
                              <div>
                                <span className="text-xs uppercase text-slate">Repos {a.pilot ? '(start with)' : ''}</span>
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  {(a.repos_now || a.repos).map((r) => (
                                    <a key={r} href={ghUrl(r, '/settings/access')} target="_blank" rel="noreferrer" dir="ltr" className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2 py-0.5 text-xs hover:underline">{r} <ExternalLink size={11} /></a>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <span className="text-xs uppercase text-slate">Setup steps</span>
                                <div className="mt-1 flex flex-wrap gap-1.5">
                                  {STEPS.map((s) => <Chip key={s.key} tone={a.setup[s.key] ? 'green' : 'gray'} title={s.hint}>{a.setup[s.key] ? '✓ ' : ''}{s.label}</Chip>)}
                                </div>
                              </div>
                              {a.needs_server && <Chip tone="amber">Needs server file access: GitHub alone is not enough</Chip>}
                              <div className="flex flex-wrap gap-2 pt-1">
                                <button type="button" onClick={() => goto('prompts', a.agent)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium hover:bg-stone-50">Open prompt</button>
                                <button type="button" onClick={() => goto('tasks', a.agent)} className="rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium hover:bg-stone-50">New task</button>
                                <CopyButton text={a.prompt} label="Copy prompt" />
                                {a.github_login && <a href={worklogUrl(a.agent)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:bg-stone-50">Worklog <ExternalLink size={12} /></a>}
                                {a.github_login && <a href={`https://github.com/${a.github_login}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg border border-line bg-white px-3 py-1.5 text-sm hover:bg-stone-50">Profile <ExternalLink size={12} /></a>}
                              </div>
                              <label htmlFor={`notes-${a.agent}`} className="block text-xs uppercase text-slate pt-1">Notes</label>
                              <textarea
                                dir="auto"
                                id={`notes-${a.agent}`}
                                defaultValue={a.notes}
                                key={`${a.agent}-notes-${a.notes}`}
                                onBlur={(e) => { if (e.target.value !== a.notes) update(a.agent, { notes: e.target.value }); }}
                                rows={2}
                                className="w-full rounded border border-line px-2 py-1 text-sm"
                                placeholder="Anything to remember about this agent"
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
