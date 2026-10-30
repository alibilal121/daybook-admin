import { adminText, useAdminText } from "../../i18n/adminText";
import { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { TIERS, STEPS, stageOf, nextStepText, ghUrl } from './hubData';
import { Bar, Chip } from './ui';

export default function SetupTab({ agents, update, error }) {
  useAdminText();

  const [scope, setScope] = useState('pilot');
  const rows = useMemo(() => agents.filter((a) => (scope === 'pilot' ? a.pilot : scope === 'all' ? true : a.tier === scope)), [agents, scope]);
  const pilot = agents.filter((a) => a.pilot);
  const verified = agents.filter((a) => a.setup.verified).length;
  const pilotDone = pilot.filter((a) => stageOf(a.setup).label === 'Complete').length;
  const stepTotals = STEPS.map((s) => agents.filter((a) => a.setup[s.key]).length);

  return (
    <div className="space-y-4">
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-white p-4"><div className="text-2xl font-bold">{pilotDone}/{pilot.length}</div><div className="text-sm text-slate">{adminText("first-10 agents fully set up")}</div></div>
        <div className="rounded-2xl border border-line bg-white p-4"><div className="text-2xl font-bold">{verified}/{agents.length}</div><div className="text-sm text-slate">{adminText("agents with a first real run")}</div></div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <div className="text-sm text-slate mb-1">{adminText("Agents past each step")}</div>
          <div className="flex flex-wrap gap-1.5">{STEPS.map((s, i) => <Chip key={s.key} tone={stepTotals[i] ? 'green' : 'gray'} title={adminText(s.hint)}>{adminText(s.label)} {stepTotals[i]}</Chip>)}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select value={scope} onChange={(e) => setScope(e.target.value)} className="rounded-lg border border-line bg-white px-2 py-1.5 text-sm" aria-label={adminText("Scope")}>
          <option value="pilot">{adminText("First 10 (pilot)")}</option>
          <option value="all">{adminText("All 63")}</option>
          {Object.entries(TIERS).map(([k, v]) => <option key={k} value={k}>{adminText(v)}</option>)}
        </select>
        <span className="text-sm text-slate">{adminText("Tick a step when it is really done. Hover a step name for what it means.")}</span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="min-w-full text-sm">
          <thead className="bg-stone-50 text-start text-xs uppercase tracking-wide text-slate">
            <tr>
              <th className="p-3">{adminText("Agent")}</th>
              <th className="p-3">{adminText("Account")}</th>
              {STEPS.map((s) => <th key={s.key} className="p-3 text-center" title={adminText(s.hint)}>{adminText(s.label)}</th>)}
              <th className="p-3">{adminText("Progress")}</th>
              <th className="p-3">{adminText("Next step")}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((a) => {
              const st = stageOf(a.setup);
              return (
                <tr key={a.agent} className="border-t border-line align-top">
                  <td className="p-3 whitespace-nowrap"><span className="me-1.5">{a.emoji}</span><span className="font-medium">{a.name.replace(/^F\d+\s+/, '')}</span></td>
                  <td className="p-3 whitespace-nowrap">{a.github_login ? <a dir="ltr" className="hover:underline" href={`https://github.com/${a.github_login}`} target="_blank" rel="noreferrer">{a.github_login}</a> : <span className="text-slate">{adminText("not created")}</span>}</td>
                  {STEPS.map((s) => (
                    <td key={s.key} className="p-3 text-center">
                      <input type="checkbox" checked={!!a.setup[s.key]} onChange={(e) => update(a.agent, { setup: { [s.key]: e.target.checked } })} aria-label={adminText(`${s.label} for ${a.agent}`)} className="h-4 w-4" />
                    </td>
                  ))}
                  <td className="p-3"><Bar value={st.done} max={st.total} color={st.done === st.total ? '#16a34a' : '#d97706'} label={adminText(st.label)} /></td>
                  <td className="p-3 min-w-64">
                    <div>{nextStepText(a)}</div>
                    {st.next && st.next.key === 'invited' && (
                      <div className="mt-1 flex flex-wrap gap-2">
                        {(a.repos_now || a.repos).map((r) => <a key={r} dir="ltr" className="inline-flex items-center gap-1 text-xs text-sky-700 hover:underline" href={ghUrl(r, '/settings/access')} target="_blank" rel="noreferrer">{r} <ExternalLink size={11} /></a>)}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
